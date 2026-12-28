use pulldown_cmark::{html, Options, Parser};
use crate::config::Collection;
use serde::Deserialize;
use std::cmp::Ordering;
use std::{collections::BTreeMap, fs, path::Path};

pub struct Doc {
    pub slug: String,
    pub title: String,
    pub description: Option<String>,
    pub date: Option<String>,
    pub updated: Option<String>,
    pub image: Option<String>,
    pub keywords: Option<String>,
    pub author: Option<String>,
    pub canonical: Option<String>,
    pub noindex: bool,
    pub nav: bool,
    pub promote: bool,
    pub order: i64,
    pub fields: BTreeMap<String, Vec<String>>,
    pub html: String,
    pub words: usize,
}

impl Doc {
    pub fn values(&self, key: &str) -> &[String] {
        self.fields.get(key).map_or(&[], |v| v.as_slice())
    }
}

#[derive(Default)]
pub struct Site {
    pub pages: Vec<Doc>,
    pub collections: Vec<Vec<Doc>>,
    pub intros: Vec<Option<Doc>>,
}

#[derive(Deserialize, Default)]
#[serde(default)]
struct Front {
    title: Option<String>,
    description: Option<String>,
    date: Option<toml::Value>,
    updated: Option<toml::Value>,
    image: Option<String>,
    keywords: Option<toml::Value>,
    author: Option<String>,
    canonical: Option<String>,
    noindex: bool,
    draft: bool,
    nav: Option<bool>,
    promote: bool,
    order: i64,
    #[serde(flatten)]
    extra: BTreeMap<String, toml::Value>,
}

fn strings(v: &toml::Value) -> Vec<String> {
    match v {
        toml::Value::Array(a) => a.iter().flat_map(strings).collect(),
        toml::Value::String(s) => vec![s.clone()],
        toml::Value::Datetime(d) => vec![d.to_string()],
        other => vec![other.to_string()],
    }
}

fn split(text: &str) -> Result<(Front, &str), String> {
    let Some(rest) = text.strip_prefix("+++\n") else { return Ok((Front::default(), text)) };
    let mut pos = 0;
    for line in rest.split_inclusive('\n') {
        if line.trim_end() == "+++" {
            let front = toml::from_str(&rest[..pos]).map_err(|e| e.to_string())?;
            return Ok((front, rest[pos + line.len()..].trim_start_matches('\n')));
        }
        pos += line.len();
    }
    Err("front matter is not closed with +++".into())
}

fn markdown(body: &str) -> String {
    let options = Options::ENABLE_TABLES
        | Options::ENABLE_STRIKETHROUGH
        | Options::ENABLE_FOOTNOTES
        | Options::ENABLE_TASKLISTS
        | Options::ENABLE_SMART_PUNCTUATION;
    let mut out = String::new();
    html::push_html(&mut out, Parser::new_ext(body, options));
    out
}

fn dated_name(stem: &str) -> Option<(&str, &str)> {
    let (date, slug) = (stem.get(..10)?, stem.get(11..)?);
    let b = date.as_bytes();
    let ok = b.iter().enumerate().all(|(i, c)| if i == 4 || i == 7 { *c == b'-' } else { c.is_ascii_digit() });
    (ok && stem.as_bytes()[10] == b'-' && !slug.is_empty()).then_some((date, slug))
}

fn date_shaped(stem: &str) -> bool {
    stem.get(..10).is_some_and(|d| d.bytes().enumerate().all(|(i, c)| if i == 4 || i == 7 { c == b'-' } else { c.is_ascii_digit() }))
}

fn real_date(d: &str) -> bool {
    let (y, m, day): (u32, u32, u32) = (d[..4].parse().unwrap_or(0), d[5..7].parse().unwrap_or(0), d[8..].parse().unwrap_or(0));
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let max = match m { 2 => if leap { 29 } else { 28 }, 4 | 6 | 9 | 11 => 30, _ => 31 };
    (1..=12).contains(&m) && (1..=max).contains(&day)
}

pub fn add_days(date: &str, days: usize) -> Option<String> {
    let date = date.get(..10).filter(|d| date_shaped(d) && real_date(d))?;
    let (mut y, mut m, mut d): (u32, u32, u32) = (date[..4].parse().ok()?, date[5..7].parse().ok()?, date[8..].parse().ok()?);
    for _ in 0..days {
        d += 1;
        if !real_date(&format!("{y:04}-{m:02}-{d:02}")) { (m, d) = (m + 1, 1); }
        if m > 12 { (y, m) = (y + 1, 1); }
    }
    Some(format!("{y:04}-{m:02}-{d:02}"))
}

fn real_date_field(name: &str, key: &str, v: Option<&toml::Value>) -> Result<Option<String>, String> {
    let Some(d) = v.map(strings).and_then(|v| v.into_iter().next()) else { return Ok(None) };
    if date_shaped(&d) && !real_date(&d[..10]) { return Err(format!("{name}: {key} '{d}' is not a real date")); }
    Ok(Some(d))
}

fn read_docs(dir: &Path, dated: bool) -> Result<Vec<Doc>, String> {
    let Ok(entries) = fs::read_dir(dir) else { return Ok(vec![]) };
    let mut paths: Vec<_> = entries.flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|e| e == "md")).collect();
    paths.sort();
    let mut docs = vec![];
    for path in paths {
        let name = path.display().to_string();
        let stem = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
        if dated && date_shaped(&stem) && !real_date(&stem[..10]) {
            return Err(format!("{name}: '{}' in the file name is not a real date", &stem[..10]));
        }
        let named = if dated { dated_name(&stem) } else { None };
        let slug = named.map_or(stem.clone(), |(_, s)| s.to_string());
        let text = fs::read_to_string(&path).map_err(|e| format!("{name}: {e}"))?.replace("\r\n", "\n");
        let (front, body) = split(&text).map_err(|e| format!("{name}: {e}"))?;
        if front.draft { continue; }
        if front.title.is_none() { eprintln!("jake: warning: {name} has no title"); }
        if front.description.is_none() { eprintln!("jake: warning: {name} has no description (search engines show it)"); }
        let date = real_date_field(&name, "date", front.date.as_ref())?.or(named.map(|(d, _)| d.to_string()));
        let updated = real_date_field(&name, "updated", front.updated.as_ref())?;
        let title = front.title.unwrap_or_else(|| slug.clone());
        let keywords = front.keywords.as_ref().map(|k| strings(k).join(", "));
        let mut fields: BTreeMap<String, Vec<String>> = front.extra.iter().map(|(k, v)| (k.clone(), strings(v))).collect();
        let mut set = |k: &str, v: Option<&String>| { if let Some(v) = v { fields.insert(k.into(), vec![v.clone()]); } };
        set("title", Some(&title));
        set("description", front.description.as_ref());
        set("date", date.as_ref());
        set("updated", updated.as_ref());
        set("author", front.author.as_ref());
        set("image", front.image.as_ref());
        set("keywords", keywords.as_ref());
        fields.insert("order".into(), vec![front.order.to_string()]);
        docs.push(Doc {
            title,
            slug,
            description: front.description,
            date,
            updated,
            image: front.image,
            keywords,
            author: front.author,
            canonical: front.canonical,
            noindex: front.noindex,
            nav: front.nav.unwrap_or(true),
            promote: front.promote,
            order: front.order,
            fields,
            words: body.split_whitespace().count(),
            html: markdown(body),
        });
    }
    Ok(docs)
}

fn no_duplicates(docs: &[Doc], dir: &str) -> Result<(), String> {
    let mut seen = std::collections::HashSet::new();
    match docs.iter().find(|d| !seen.insert(d.slug.to_lowercase())) {
        Some(d) => Err(format!("{dir}: two files have the slug '{}'", d.slug)),
        None => Ok(()),
    }
}

fn sort_docs(docs: &mut [Doc], sort: &str) {
    let (desc, key) = sort.strip_prefix('-').map_or((false, sort), |k| (true, k));
    docs.sort_by(|a, b| match (a.values(key).first(), b.values(key).first()) {
        (None, None) => Ordering::Equal,
        (None, _) => Ordering::Greater,
        (_, None) => Ordering::Less,
        (Some(x), Some(y)) => {
            let o = match (x.parse::<f64>(), y.parse::<f64>()) {
                (Ok(p), Ok(q)) => p.partial_cmp(&q).unwrap_or(Ordering::Equal),
                _ => x.to_lowercase().cmp(&y.to_lowercase()),
            };
            if desc { o.reverse() } else { o }
        }
    });
}

pub fn slugify(s: &str) -> String {
    let slug: String = s.to_lowercase().chars().map(|c| if c.is_alphanumeric() { c } else { '-' }).collect();
    slug.split('-').filter(|p| !p.is_empty()).collect::<Vec<_>>().join("-")
}

fn check_filters(docs: &[Doc], c: &Collection) {
    for f in &c.filters {
        let mut seen: std::collections::HashMap<String, String> = Default::default();
        for v in docs.iter().flat_map(|d| d.values(f)) {
            let slug = slugify(v);
            if slug.is_empty() {
                eprintln!("jake: warning: {} filter '{f}' value '{v}' has no letters or digits, skipped", c.name);
            } else if let Some(other) = seen.insert(slug, v.clone()).filter(|o| o.to_lowercase() != v.to_lowercase()) {
                eprintln!("jake: warning: {} filter '{f}' values '{other}' and '{v}' share one page", c.name);
            }
        }
    }
}

pub fn load(pages_dir: &Path, collections: &[Collection]) -> Result<Site, String> {
    let mut pages = read_docs(pages_dir, false)?;
    pages.sort_by(|a, b| (a.order, &a.title).cmp(&(b.order, &b.title)));
    no_duplicates(&pages, &pages_dir.display().to_string())?;
    let mut site = Site { pages, ..Default::default() };
    let mut folders = vec![pages_dir.to_path_buf()];
    for c in collections {
        let dir = Path::new(&c.folder);
        if folders.iter().any(|f| f == dir) {
            return Err(format!("the folder {} is used twice (pages and each collection need their own)", c.folder));
        }
        folders.push(dir.to_path_buf());
        let mut docs = read_docs(dir, true)?;
        let intro = docs.iter().position(|d| d.slug == "index").map(|i| docs.remove(i));
        sort_docs(&mut docs, &c.sort);
        no_duplicates(&docs, &c.folder)?;
        let taken = c.filters.iter().chain([&c.page_url]);
        if let Some(d) = docs.iter().find(|d| taken.clone().any(|t| t.eq_ignore_ascii_case(&d.slug))) {
            return Err(format!("{}/{}.md: '{}' is a reserved name in this collection", c.folder, d.slug, d.slug));
        }
        check_filters(&docs, c);
        site.collections.push(docs);
        site.intros.push(intro);
    }
    if let Some(p) = site.pages.iter().find(|p| p.slug == "img" || collections.iter().any(|c| c.url.eq_ignore_ascii_case(&p.slug))) {
        return Err(format!("{}/{}.md: '{}' is a reserved name", pages_dir.display(), p.slug, p.slug));
    }
    Ok(site)
}
