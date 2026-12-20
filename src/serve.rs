use std::{
    collections::hash_map::DefaultHasher,
    fs,
    hash::{Hash, Hasher},
    io::{Read, Write},
    net::{TcpListener, TcpStream},
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicU64, Ordering},
        Arc,
    },
    thread,
    time::Duration,
};

const RELOAD: &str = "<script>let v;setInterval(async()=>{try{const t=await(await fetch('/__jake_version')).text();if(v&&t!==v)location.reload();v=t}catch(e){}},600)</script>";

fn walk(path: &Path, h: &mut DefaultHasher) {
    let Ok(meta) = fs::metadata(path) else { return };
    (path, meta.len(), meta.modified().ok()).hash(h);
    if meta.is_dir() {
        let mut entries: Vec<_> = fs::read_dir(path).into_iter().flatten().flatten().map(|e| e.path()).collect();
        entries.sort();
        entries.iter().for_each(|e| walk(e, h));
    }
}

fn fingerprint(paths: &[PathBuf]) -> u64 {
    let mut h = DefaultHasher::new();
    paths.iter().for_each(|p| walk(p, &mut h));
    h.finish()
}

fn content_type(path: &Path) -> &'static str {
    match path.extension().and_then(|e| e.to_str()).unwrap_or_default() {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css",
        "js" => "text/javascript",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "ico" => "image/x-icon",
        "xml" => "application/xml",
        "json" => "application/json",
        "txt" => "text/plain; charset=utf-8",
        "mp4" => "video/mp4",
        _ => "application/octet-stream",
    }
}

fn respond(stream: &mut TcpStream, status: &str, extra: &str, body: &[u8]) {
    let head = format!("HTTP/1.1 {status}\r\n{extra}Content-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n", body.len());
    let _ = stream.write_all(head.as_bytes()).and_then(|_| stream.write_all(body));
}

fn handle(mut stream: TcpStream, out: &Path, version: &AtomicU64) {
    let mut buf = [0u8; 4096];
    let Ok(n) = stream.read(&mut buf) else { return };
    let request = String::from_utf8_lossy(&buf[..n]);
    let target = request.split_whitespace().nth(1).unwrap_or("/");
    let url = target.split(['?', '#']).next().unwrap_or("/");
    if url == "/__jake_version" {
        return respond(&mut stream, "200 OK", "", version.load(Ordering::Relaxed).to_string().as_bytes());
    }
    if url.contains("..") {
        return respond(&mut stream, "400 Bad Request", "", b"bad request");
    }
    let mut path = out.join(url.trim_start_matches('/'));
    if path.is_dir() {
        if !url.ends_with('/') {
            return respond(&mut stream, "301 Moved Permanently", &format!("Location: {url}/\r\n"), b"");
        }
        path.push("index.html");
    }
    match fs::read(&path) {
        Ok(mut body) => {
            let kind = content_type(&path);
            if kind.starts_with("text/html") {
                let html = String::from_utf8_lossy(&body).replace("</body>", &format!("{RELOAD}</body>"));
                body = html.into_bytes();
            }
            respond(&mut stream, "200 OK", &format!("Content-Type: {kind}\r\n"), &body);
        }
        Err(_) => respond(&mut stream, "404 Not Found", "Content-Type: text/plain\r\n", b"not found"),
    }
}

pub fn run(out: String, port: u16, build: impl Fn() -> Vec<PathBuf> + Send + 'static) -> Result<(), String> {
    let listener = TcpListener::bind(("127.0.0.1", port)).map_err(|e| format!("port {port}: {e}"))?;
    let version = Arc::new(AtomicU64::new(1));
    let mut watched = build();
    let bump = version.clone();
    thread::spawn(move || {
        let mut last = fingerprint(&watched);
        loop {
            thread::sleep(Duration::from_millis(400));
            if fingerprint(&watched) != last {
                watched = build();
                last = fingerprint(&watched);
                bump.fetch_add(1, Ordering::Relaxed);
                println!("jake: reloaded");
            }
        }
    });
    println!("jake: serving {out}/ at http://localhost:{port}/  (Ctrl-C to stop)");
    let out = PathBuf::from(out);
    for stream in listener.incoming().flatten() {
        let (out, version) = (out.clone(), version.clone());
        thread::spawn(move || handle(stream, &out, &version));
    }
    Ok(())
}
