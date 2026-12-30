use serde::Deserialize;

#[derive(Deserialize)]
#[serde(default)]
pub struct Data {
    pub name: String,
    pub base_url: String,
    pub lang: String,
    pub description: Option<String>,
    pub keywords: Option<String>,
    pub image: Option<String>,
    pub template: String,
    pub page_layout: String,
    pub theme: String,
    pub primary_color: Option<String>,
    pub colors: std::collections::BTreeMap<String, String>,
    pub content: Content,
    pub text: Text,
    pub collections: Vec<Collection>,
    pub text_align: Option<String>,
    pub share: bool,
    pub theme_toggle: bool,
    pub dir: String,
    pub label: Option<String>,
    pub footer_text: Option<String>,
    pub footer_links: Vec<Link>,
    #[serde(skip)]
    pub prefix: String,
    #[serde(skip)]
    pub langs: Vec<(String, String, String)>,
    pub font: Option<String>,
    pub font_url: Option<String>,
    pub radius: Option<String>,
    pub width: Option<String>,
    pub background: Option<String>,
    pub animations: bool,
    pub footer: bool,
    pub custom_css: Option<String>,
    pub custom_css_file: Option<String>,
    pub gtag_id: Option<String>,
    pub socials: Vec<Item>,
    pub sections: Vec<Section>,
}

#[derive(Deserialize)]
#[serde(default)]
pub struct Content {
    pub pages: String,
}

impl Default for Content {
    fn default() -> Self {
        Self { pages: "content".into() }
    }
}

#[derive(Deserialize)]
#[serde(default)]
pub struct Text {
    pub home: String,
    pub theme: String,
    pub system: String,
    pub light: String,
    pub dark: String,
    pub made_with: String,
    pub share: String,
    pub new: String,
    pub months: Vec<String>,
}

impl Default for Text {
    fn default() -> Self {
        let months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        Self { home: "Home".into(), theme: "Theme".into(), system: "System".into(), light: "Light".into(), dark: "Dark".into(), made_with: "Made with".into(), share: "Share".into(), new: "New".into(), months: months.map(String::from).to_vec() }
    }
}

#[derive(Deserialize)]
#[serde(default)]
pub struct CollectionText {
    pub all_items: String,
    pub all_filter: String,
    pub search_placeholder: String,
    pub no_results: String,
    pub read_time: String,
    pub feed: String,
    pub newer: String,
    pub older: String,
    pub page_of: String,
    pub subscribe: String,
    pub email_placeholder: String,
}

impl Default for CollectionText {
    fn default() -> Self {
        Self {
            all_items: "\u{2190} All posts".into(),
            all_filter: "All".into(),
            search_placeholder: "Search".into(),
            no_results: "Nothing found".into(),
            read_time: "{n} min read".into(),
            feed: "RSS".into(),
            newer: "\u{2190} Newer".into(),
            older: "Older \u{2192}".into(),
            page_of: "Page {page} of {pages}".into(),
            subscribe: "Subscribe".into(),
            email_placeholder: "you@example.com".into(),
        }
    }
}

#[derive(Deserialize)]
#[serde(default)]
pub struct Collection {
    pub name: String,
    pub folder: String,
    pub url: String,
    pub description: Option<String>,
    pub sort: String,
    pub per_page: usize,
    pub filters: Vec<String>,
    pub search: Vec<String>,
    pub page_url: String,
    pub layout: String,
    pub feed: bool,
    pub newsletter: Option<String>,
    pub text: CollectionText,
}

impl Default for Collection {
    fn default() -> Self {
        Self {
            name: "Blog".into(),
            folder: "content/blog".into(),
            url: "blog".into(),
            description: None,
            sort: "-date".into(),
            per_page: 0,
            filters: vec!["tags".into()],
            search: vec![],
            page_url: "page".into(),
            layout: "list".into(),
            feed: true,
            newsletter: None,
            text: CollectionText::default(),
        }
    }
}

#[derive(Deserialize)]
#[serde(default)]
pub struct Section {
    pub title: String,
    pub description: Option<String>,
    pub layout: Option<String>,
    pub direction: Option<String>,
    pub item_style: String,
    pub shape: Option<String>,
    #[serde(skip)]
    pub drawing: Option<String>,
    #[serde(skip)]
    pub play: Option<String>,
    pub icon_size: Option<String>,
    pub collapsible: bool,
    pub collapsed: bool,
    pub source: Option<String>,
    pub limit: usize,
    pub days: usize,
    pub place: String,
    pub items: Vec<Item>,
}

#[derive(Deserialize, Default)]
#[serde(default)]
pub struct Link {
    pub title: String,
    pub url: String,
    pub icon: Option<String>,
}

#[derive(Deserialize, Default)]
#[serde(default)]
pub struct Item {
    pub title: Option<String>,
    pub description: Option<String>,
    pub url: Option<String>,
    pub icon: Option<String>,
    pub image: Option<String>,
    pub badge: Option<String>,
    pub text: Option<String>,
    pub embed_url: Option<String>,
    pub embed_height: Option<toml::Value>,
    pub featured: bool,
    pub animate: Option<String>,
    pub show_from: Option<String>,
    pub show_until: Option<String>,
    pub warning: Option<String>,
    pub divider: bool,
    pub form: Option<String>,
    pub placeholder: Option<String>,
    pub links: Vec<Link>,
}

impl Default for Data {
    fn default() -> Self {
        Self {
            name: String::new(),
            base_url: String::new(),
            lang: "en".into(),
            description: None,
            keywords: None,
            image: None,
            template: "catppuccin".into(),
            page_layout: "single".into(),
            theme: "auto".into(),
            primary_color: None,
            colors: Default::default(),
            content: Content::default(),
            text: Text::default(),
            collections: vec![Collection::default()],
            text_align: None,
            share: false,
            theme_toggle: false,
            dir: "auto".into(),
            label: None,
            footer_text: None,
            footer_links: vec![],
            prefix: String::new(),
            langs: vec![],
            font: None,
            font_url: None,
            radius: None,
            width: None,
            background: None,
            animations: true,
            footer: true,
            custom_css: None,
            custom_css_file: None,
            gtag_id: None,
            socials: vec![],
            sections: vec![],
        }
    }
}

impl Default for Section {
    fn default() -> Self {
        Self {
            title: String::new(),
            description: None,
            layout: None,
            direction: None,
            item_style: "outline".into(),
            shape: None,
            drawing: None,
            play: None,
            icon_size: None,
            collapsible: false,
            collapsed: false,
            source: None,
            limit: 0,
            days: 0,
            place: "main".into(),
            items: vec![],
        }
    }
}

impl Section {
    pub fn layout(&self) -> &str {
        match (&self.layout, &self.direction) {
            (Some(l), _) => l,
            (None, Some(d)) if d == "row" => "row",
            _ => "list",
        }
    }
}

impl Item {
    pub fn embed_height(&self) -> Option<String> {
        match &self.embed_height {
            Some(toml::Value::String(s)) => Some(s.clone()),
            Some(v) => Some(v.to_string()),
            None => None,
        }
    }
}

fn one_of(what: &str, value: &str, allowed: &[&str]) -> Result<(), String> {
    if allowed.contains(&value) { return Ok(()); }
    Err(format!("invalid {what} '{value}' (use one of: {})", allowed.join(", ")))
}

fn valid_date(key: &str, v: &str) -> Result<(), String> {
    let b = v.as_bytes();
    let ok = b.len() >= 10
        && b[4] == b'-'
        && b[7] == b'-'
        && [0, 1, 2, 3, 5, 6, 8, 9].iter().all(|&i| b[i].is_ascii_digit());
    if ok { Ok(()) } else { Err(format!("invalid {key} '{v}' (use YYYY-MM-DD or YYYY-MM-DDTHH:MM:SSZ)")) }
}

const TOP_KEYS: &[&str] = &[
    "name", "base_url", "lang", "description", "keywords", "image", "template", "page_layout", "theme", "primary_color", "colors", "content", "text", "collections", "theme_toggle", "dir", "label", "footer_text", "footer_links", "languages",
    "text_align", "font", "font_url", "radius", "width", "background", "animations", "footer", "custom_css",
    "custom_css_file", "gtag_id", "share", "socials", "sections",
];
const COLOR_KEYS: &[&str] =
    &["bg", "fg", "muted", "accent", "accent-fg", "card", "card-hover", "card-border", "radius", "line"];
const CONTENT_KEYS: &[&str] = &["pages"];
const TEXT_KEYS: &[&str] = &["home", "theme", "system", "light", "dark", "made_with", "share", "new", "months"];
const COLLECTION_KEYS: &[&str] = &[
    "name", "folder", "url", "description", "sort", "per_page", "filters", "search", "page_url", "layout", "feed", "newsletter", "text",
];
const COLLECTION_TEXT_KEYS: &[&str] =
    &["all_items", "all_filter", "search_placeholder", "no_results", "read_time", "feed", "newer", "older", "page_of", "subscribe", "email_placeholder"];
const SECTION_KEYS: &[&str] =
    &["title", "description", "layout", "direction", "item_style", "icon_size", "shape", "collapsible", "collapsed", "source", "limit", "days", "place", "items", "icon"];
const ITEM_KEYS: &[&str] = &[
    "title", "description", "url", "icon", "image", "badge", "text", "embed_url", "embed_height", "featured",
    "animate", "show_from", "show_until", "warning", "divider", "form", "placeholder", "links",
];

fn warn_unknown(table: &toml::Value, known: &[&str], place: &str) {
    for key in table.as_table().into_iter().flat_map(|t| t.keys()) {
        if !known.contains(&key.as_str()) {
            eprintln!("jake: warning: unknown key '{key}' in {place}");
        }
    }
}

pub fn warn_unknown_keys(raw: &toml::Value) {
    warn_unknown(raw, TOP_KEYS, "data.toml");
    if let Some(t) = raw.get("content") { warn_unknown(t, CONTENT_KEYS, "[content]"); }
    if let Some(t) = raw.get("text") { warn_unknown(t, TEXT_KEYS, "[text]"); }
    let list = |v: Option<&toml::Value>| v.and_then(|v| v.as_array()).cloned().unwrap_or_default();
    for c in list(raw.get("collections")) {
        warn_unknown(&c, COLLECTION_KEYS, "[[collections]]");
        if let Some(t) = c.get("text") { warn_unknown(t, COLLECTION_TEXT_KEYS, "[collections.text]"); }
    }
    for s in list(raw.get("socials")) { warn_unknown(&s, ITEM_KEYS, "[[socials]]"); }
    for s in list(raw.get("sections")) {
        warn_unknown(&s, SECTION_KEYS, "[[sections]]");
        for i in list(s.get("items")) { warn_unknown(&i, ITEM_KEYS, "[[sections.items]]"); }
    }
}

impl Data {
    pub fn direction(&self) -> &str {
        let rtl = ["ar", "fa", "he", "ur", "ps", "ckb", "yi", "dv"];
        match self.dir.as_str() {
            "auto" if rtl.contains(&self.lang.split('-').next().unwrap_or_default()) => "rtl",
            "auto" => "ltr",
            d => d,
        }
    }

    pub fn validate(&self) -> Result<(), String> {
        one_of("theme", &self.theme, &["auto", "system", "light", "dark"])?;
        one_of("dir", &self.dir, &["auto", "ltr", "rtl"])?;
        one_of("page_layout", &self.page_layout, &["single", "split"])?;
        if let Some(a) = &self.text_align { one_of("text_align", a, &["left", "center", "right"])?; }
        if let Some(id) = &self.gtag_id {
            if !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
                return Err(format!("invalid gtag_id '{id}'"));
            }
        }
        if let Some(c) = &self.primary_color {
            if !c.starts_with('#') {
                eprintln!("jake: warning: primary_color '{c}' is not a #hex color, so text on filled buttons stays white");
            }
        }
        if self.text.months.len() != 12 { return Err("text.months needs 12 names".into()); }
        let word = |v: &str| !v.is_empty() && v.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
        let mut urls = std::collections::HashSet::new();
        for c in &self.collections {
            if !word(&c.url) || c.url == "img" {
                return Err(format!("invalid collections url '{}' (letters, digits, - and _ only, not 'img')", c.url));
            }
            if !urls.insert(c.url.to_lowercase()) { return Err(format!("two collections use the url '{}'", c.url)); }
            if !word(&c.page_url) { return Err(format!("invalid page_url '{}' in collection '{}'", c.page_url, c.name)); }
            if let Some(f) = c.filters.iter().find(|f| !word(f) || **f == c.page_url) {
                return Err(format!("invalid filter '{f}' in collection '{}'", c.name));
            }
            one_of("collection layout", &c.layout, &["list", "grid"])?;
        }
        for (k, v) in &self.colors {
            one_of("colors key", k, COLOR_KEYS)?;
            let lower = v.to_lowercase();
            if v.contains(['<', '>', '{', '}', ';', '\\']) || ["/*", "url(", "@import", "expression("].iter().any(|b| lower.contains(b)) {
                return Err(format!("invalid colors.{k} '{v}'"));
            }
        }
        for s in &self.sections {
            if s.collapsible && s.title.is_empty() {
                return Err("a collapsible section needs a title".into());
            }
            one_of("layout", s.layout(), &["list", "grid", "row", "compact", "banner"])?;
            one_of("place", &s.place, &["top", "hero", "main"])?;
            if let Some(src) = &s.source {
                let urls = self.collections.iter().map(|c| c.url.as_str());
                one_of("section source", src, &["promoted"].into_iter().chain(urls).collect::<Vec<_>>())?;
            }
            one_of("item_style", &s.item_style, &["outline", "filled", "ghost"])?;
            for (n, i) in s.items.iter().enumerate() {
                if let Some(a) = &i.animate { one_of("animate", a, &["pulse", "shake", "bounce", "glow"])?; }
                for (key, v) in [("show_from", &i.show_from), ("show_until", &i.show_until)] {
                    if let Some(v) = v { valid_date(key, v)?; }
                }
                let empty = i.url.is_none() && i.links.is_empty() && i.form.is_none() && i.embed_url.is_none() && i.text.is_none() && !i.divider;
                if empty {
                    eprintln!("jake: warning: item {} in section '{}' has no url, links, form, embed_url, text or divider, skipped", n + 1, s.title);
                }
            }
        }
        Ok(())
    }
}
