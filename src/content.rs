use pulldown_cmark::{html, Options, Parser};
use serde::Deserialize;
use std::{fs, path::Path};

pub struct Doc {
    pub slug: String,
    pub title: String,
    pub description: Option<String>,
    pub date: Option<String>,
    pub nav: bool,
    pub order: i64,
    pub tags: Vec<String>,
    pub html: String,
    pub words: usize,
}

#[derive(Default)]
pub struct Site {
    pub pages: Vec<Doc>,
    pub posts: Vec<Doc>,
}

#[derive(Deserialize, Default)]
#[serde(default, deny_unknown_fields)]
struct Front {
    title: Option<String>,
    description: Option<String>,
    date: Option<toml::Value>,
    draft: bool,
    nav: Option<bool>,
    order: i64,
    tags: Vec<String>,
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

fn read_docs(dir: &Path, is_post: bool) -> Result<Vec<Doc>, String> {
    let Ok(entries) = fs::read_dir(dir) else { return Ok(vec![]) };
    let mut paths: Vec<_> = entries.flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|e| e == "md")).collect();
    paths.sort();
    let mut docs = vec![];
    for path in paths {
        let name = path.display().to_string();
        let stem = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
        let named = if is_post { dated_name(&stem) } else { None };
        let slug = named.map_or(stem.clone(), |(_, s)| s.to_string());
        let text = fs::read_to_string(&path).map_err(|e| format!("{name}: {e}"))?.replace("\r\n", "\n");
        let (front, body) = split(&text).map_err(|e| format!("{name}: {e}"))?;
        if front.draft { continue; }
        let date = front.date.map(|v| match v {
            toml::Value::String(s) => s,
            toml::Value::Datetime(d) => d.to_string(),
            other => other.to_string(),
        });
        let date = date.or(named.map(|(d, _)| d.to_string()));
        if is_post && date.is_none() {
            return Err(format!("{name}: a blog post needs a date, e.g. date = 2026-01-31"));
        }
        docs.push(Doc {
            title: front.title.unwrap_or_else(|| slug.clone()),
            slug,
            description: front.description,
            date,
            nav: front.nav.unwrap_or(true),
            order: front.order,
            tags: front.tags,
            words: body.split_whitespace().count(),
            html: markdown(body),
        });
    }
    Ok(docs)
}

pub fn load(pages_dir: &Path, blog_dir: &Path, blog_url: &str) -> Result<Site, String> {
    let mut pages = read_docs(pages_dir, false)?;
    pages.sort_by(|a, b| (a.order, &a.title).cmp(&(b.order, &b.title)));
    let mut posts = read_docs(blog_dir, true)?;
    posts.sort_by(|a, b| b.date.cmp(&a.date));
    if let Some(p) = pages.iter().find(|p| p.slug == blog_url || p.slug == "img") {
        return Err(format!("{}/{}.md: '{}' is a reserved name", pages_dir.display(), p.slug, p.slug));
    }
    Ok(Site { pages, posts })
}
