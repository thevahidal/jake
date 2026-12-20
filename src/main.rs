mod config;
mod content;
mod render;
mod serve;

use config::Data;
use std::{fs, path::{Path, PathBuf}, process::ExitCode};

const HELP: &str = "Usage: jake [serve|templates|new-theme NAME] [--config data.toml] [--out dist] [--template NAME] [--port 8000]";

struct Options {
    config: String,
    out: String,
    template: Option<String>,
}

fn watch_paths(config: &str, data: &Data) -> Vec<PathBuf> {
    let mut watch = vec![PathBuf::from(config), PathBuf::from(&data.content.pages), PathBuf::from(&data.content.blog)];
    watch.extend(data.template.ends_with(".css").then(|| PathBuf::from(&data.template)));
    watch.extend(data.custom_css_file.iter().map(PathBuf::from));
    watch
}

fn build(o: &Options) -> Result<Vec<PathBuf>, String> {
    let text = fs::read_to_string(&o.config).map_err(|e| format!("{}: {e}", o.config))?;
    let raw: toml::Value = toml::from_str(&text).map_err(|e| format!("{}: {e}", o.config))?;
    config::warn_unknown_keys(&raw);
    let mut data: Data = raw.try_into().map_err(|e| format!("{}: {e}", o.config))?;
    if let Some(t) = &o.template { data.template = t.clone(); }
    data.validate()?;
    let watch = watch_paths(&o.config, &data);
    let site = content::load(Path::new(&data.content.pages), Path::new(&data.content.blog), &data.content.blog_url)?;
    for (path, text) in render::build(&data, &site)? {
        let path = Path::new(&o.out).join(path);
        fs::create_dir_all(path.parent().unwrap_or(Path::new("."))).map_err(|e| e.to_string())?;
        fs::write(&path, text).map_err(|e| format!("{}: {e}", path.display()))?;
    }
    Ok(watch)
}

fn new_theme(name: &str) -> Result<(), String> {
    let path = format!("{}.css", name.trim_end_matches(".css"));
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
