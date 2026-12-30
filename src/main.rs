mod config;
mod content;
mod render;
mod serve;

use config::Data;
use std::{fs, path::{Path, PathBuf}, process::ExitCode};

const HELP: &str = "Usage: jake [serve|templates|new-theme NAME] [--config data.toml] [--out dist] [--template NAME] [--port 8000] [--version]";

struct Options {
    config: String,
    out: String,
    template: Option<String>,
}

fn watch_paths(config: &str, data: &Data) -> Vec<PathBuf> {
    let mut watch = vec![PathBuf::from(config), PathBuf::from(&data.content.pages)];
    watch.extend(data.collections.iter().map(|c| PathBuf::from(&c.folder)));
    watch.extend(data.template.ends_with(".css").then(|| PathBuf::from(&data.template)));
    watch.extend(data.custom_css_file.iter().map(PathBuf::from));
    watch.extend(data.sections.iter().filter_map(|s| s.shape.as_ref()).filter(|f| f.ends_with(".glsl")).map(PathBuf::from));
    watch
}

fn merge(a: &mut toml::Value, b: toml::Value) {
    match (a, b) {
        (toml::Value::Table(x), toml::Value::Table(y)) => {
            for (k, v) in y {
                match x.get_mut(&k) {
                    Some(e) => merge(e, v),
                    None => { x.insert(k, v); }
                }
            }
        }
        (a, b) => *a = b,
    }
}

fn build(o: &Options) -> Result<Vec<PathBuf>, String> {
    let text = fs::read_to_string(&o.config).map_err(|e| format!("{}: {e}", o.config))?;
    let mut raw: toml::Value = toml::from_str(&text).map_err(|e| format!("{}: {e}", o.config))?;
    config::warn_unknown_keys(&raw);
    let languages = raw.as_table_mut().and_then(|t| t.remove("languages"));
    let load = |raw: toml::Value| -> Result<Data, String> {
        let mut data: Data = raw.try_into().map_err(|e| format!("{}: {e}", o.config))?;
        if let Some(t) = &o.template { data.template = t.clone(); }
        if data.theme == "system" { data.theme = "auto".into(); }
        data.validate()?;
        // A shape can be a drawing in the site's own folder
        for s in &mut data.sections {
            let Some(file) = s.shape.as_ref().filter(|f| f.ends_with(".glsl")) else { continue };
            s.drawing = Some(fs::read_to_string(file).map_err(|e| format!("shape {file}: {e}"))?);
            // A script of the same name lets visitors play with it
            s.play = fs::read_to_string(file.replace(".glsl", ".js")).ok();
        }
        Ok(data)
    };
    let mut datas = vec![load(raw.clone())?];
    let mut langs = vec![(datas[0].lang.clone(), datas[0].label.clone().unwrap_or_else(|| datas[0].lang.to_uppercase()), String::new())];
    for (code, over) in languages.and_then(|l| l.as_table().cloned()).unwrap_or_default() {
        if code.is_empty() || code == "img" || !code.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
            return Err(format!("invalid language code '{code}'"));
        }
        if langs.iter().any(|l| l.0 == code) { return Err(format!("language '{code}' is listed twice")); }
        let mut merged = raw.clone();
        merge(&mut merged, over);
        if let Some(t) = merged.as_table_mut() {
            t.insert("lang".into(), toml::Value::String(code.clone()));
            t.remove("label");
        }
        let mut data = load(merged)?;
        data.label = None;
        langs.push((code.clone(), langs_label(&text, &code), format!("{code}/")));
        data.prefix = format!("{code}/");
        datas.push(data);
    }
    for d in &mut datas { d.langs = langs.clone(); }
    let mut watch = vec![];
    let mut sites = vec![];
    for data in datas {
        watch.extend(watch_paths(&o.config, &data));
        let site = content::load(Path::new(&data.content.pages), &data.collections)?;
        sites.push((data, site));
    }
    for (path, text) in render::build(&sites)? {
        let path = Path::new(&o.out).join(path);
        fs::create_dir_all(path.parent().unwrap_or(Path::new("."))).map_err(|e| e.to_string())?;
        fs::write(&path, text).map_err(|e| format!("{}: {e}", path.display()))?;
    }
    Ok(watch)
}

fn langs_label(text: &str, code: &str) -> String {
    toml::from_str::<toml::Value>(text)
        .ok()
        .and_then(|v| v.get("languages")?.get(code)?.get("label")?.as_str().map(String::from))
        .unwrap_or_else(|| code.to_uppercase())
}

fn new_theme(name: &str) -> Result<(), String> {
    let name = name.trim_end_matches(".css");
    if name.is_empty() || !name.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
        return Err("a theme name can use letters, digits, - and _ only".into());
    }
    let path = format!("{name}.css");
    if Path::new(&path).exists() { return Err(format!("{path} already exists")); }
    let (_, css) = render::TEMPLATES.iter().find(|(n, _)| *n == "catppuccin").ok_or("missing base theme")?;
    fs::write(&path, css).map_err(|e| format!("{path}: {e}"))?;
    println!("created {path}\nedit its colors, then set template = \"{path}\" in data.toml");
    Ok(())
}

fn run() -> Result<(), String> {
    let mut o = Options { config: "data.toml".into(), out: "dist".into(), template: None };
    let (mut serve, mut port) = (false, 8000u16);
    let mut args = std::env::args().skip(1);
    while let Some(arg) = args.next() {
        let mut value = || args.next().ok_or(format!("{arg} needs a value"));
        match arg.as_str() {
            "new-theme" => {
                let name = value()?;
                return new_theme(&name);
            }
            "templates" => {
                render::TEMPLATES.iter().for_each(|(n, _)| println!("{n}"));
                return Ok(());
            }
            "--version" => {
                println!("jake {}", env!("CARGO_PKG_VERSION"));
                return Ok(());
            }
            "serve" => serve = true,
            "--config" => o.config = value()?,
            "--out" => o.out = value()?,
            "--template" => o.template = Some(value()?),
            "--port" => port = value()?.parse().map_err(|_| "--port needs a number".to_string())?,
            _ => return Err(HELP.into()),
        }
    }
    if !serve {
        return build(&o).map(|_| ());
    }
    let out = o.out.clone();
    serve::run(out, port, move || {
        build(&o).unwrap_or_else(|e| {
            eprintln!("jake: {e}");
            let data = fs::read_to_string(&o.config).ok().and_then(|t| toml::from_str::<Data>(&t).ok());
            match data {
                Some(d) => watch_paths(&o.config, &d),
                None => vec![PathBuf::from(&o.config), PathBuf::from("content"), PathBuf::from("content/blog")],
            }
        })
    })
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("jake: {e}");
            ExitCode::FAILURE
        }
    }
}
