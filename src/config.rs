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
    pub text_align: Option<String>,
    pub share: bool,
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
    pub blog: String,
    pub blog_url: String,
}

impl Default for Content {
    fn default() -> Self {
        Self { pages: "content".into(), blog: "content/blog".into(), blog_url: "blog".into() }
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
    pub icon_size: Option<String>,
    pub collapsible: bool,
    pub collapsed: bool,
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
            text_align: None,
            share: false,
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
            icon_size: None,
            collapsible: false,
            collapsed: false,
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
    "name", "base_url", "lang", "description", "keywords", "image", "template", "page_layout", "theme", "primary_color", "colors", "content",
    "text_align", "font", "font_url", "radius", "width", "background", "animations", "footer", "custom_css",
    "custom_css_file", "gtag_id", "share", "socials", "sections",
];
const COLOR_KEYS: &[&str] =
    &["bg", "fg", "muted", "accent", "accent-fg", "card", "card-hover", "card-border", "radius", "line"];
const CONTENT_KEYS: &[&str] = &["pages", "blog", "blog_url"];
const SECTION_KEYS: &[&str] =
    &["title", "description", "layout", "direction", "item_style", "icon_size", "collapsible", "collapsed", "items", "icon"];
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
    let list = |v: Option<&toml::Value>| v.and_then(|v| v.as_array()).cloned().unwrap_or_default();
    for s in list(raw.get("socials")) { warn_unknown(&s, ITEM_KEYS, "[[socials]]"); }
    for s in list(raw.get("sections")) {
        warn_unknown(&s, SECTION_KEYS, "[[sections]]");
        for i in list(s.get("items")) { warn_unknown(&i, ITEM_KEYS, "[[sections.items]]"); }
    }
}

impl Data {
    pub fn validate(&self) -> Result<(), String> {
        one_of("theme", &self.theme, &["auto", "light", "dark"])?;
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
        let url = &self.content.blog_url;
        if url.is_empty() || url == "img" || !url.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
            return Err(format!("invalid content.blog_url '{url}' (letters, digits, - and _ only, not 'img')"));
        }
        for (k, v) in &self.colors {
            one_of("colors key", k, COLOR_KEYS)?;
            if v.contains(['<', '>', '{', '}', ';']) { return Err(format!("invalid colors.{k} '{v}'")); }
        }
        for s in &self.sections {
            if s.collapsible && s.title.is_empty() {
                return Err("a collapsible section needs a title".into());
            }
            one_of("layout", s.layout(), &["list", "grid", "row", "compact"])?;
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
