import fs from "node:fs";
import fsp from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), "..");
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

function build() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, "scripts", "build.mjs")], {
      cwd: ROOT,
      stdio: "inherit",
      env: { ...process.env, BASE_PATH: "" },
    });
    child.on("exit", (code) => resolve(code || 0));
  });
}

function safePath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  } catch {
    return null;
  }
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const target = path.join(DIST, normalized);
  if (!target.startsWith(DIST)) return null;
  return target;
}

async function resolveFile(urlPath) {
  let target = safePath(urlPath);
  if (!target) return null;
  try {
    const stat = await fsp.stat(target);
    if (stat.isDirectory()) {
      target = path.join(target, "index.html");
      await fsp.access(target);
      return target;
    }
    return target;
  } catch {
    // Tenta a rota "limpa": /cronicas/ -> /cronicas/index.html
    if (!urlPath.endsWith("/") && !path.extname(urlPath)) {
      const candidate = path.join(target, "index.html");
      try {
        await fsp.access(candidate);
        return candidate;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const server = http.createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method || "GET")) {
    response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Método não permitido");
    return;
  }

  const urlPath = request.url || "/";
  const file = await resolveFile(urlPath);

  if (!file) {
    const notFound = path.join(DIST, "404.html");
    let body = "Página não encontrada";
    try {
      body = await fsp.readFile(notFound, "utf8");
    } catch {
      // Mantém o texto simples.
    }
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : body);
    return;
  }

  const relative = path.relative(DIST, file);
  const contentType = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  fs.createReadStream(file).pipe(response);
});

let watcher = null;
let debounce = null;
let building = false;

async function startWatcher() {
  const targets = ["content", "src", "public"].map((name) => path.join(ROOT, name));

  const schedule = () => {
    clearTimeout(debounce);
    debounce = setTimeout(async () => {
      if (building) return schedule();
      building = true;
      console.log("\nAlteração detectada. Reconstruindo...");
      await build();
      building = false;
      console.log("Pronto. Recarregue a página.\n");
    }, 220);
  };

  for (const target of targets) {
    try {
      watcher = fs.watch(target, { recursive: true }, schedule);
    } catch (error) {
      console.warn(`Não foi possível observar ${target}: ${error.message}`);
    }
  }
  return watcher;
}

async function main() {
  const code = await build();
  if (code !== 0) {
    console.error("Build inicial falhou. Corrija o erro e rode novamente.");
    process.exit(code);
  }

  server.listen(PORT, HOST, () => {
    console.log(`\nPré-visualização local: http://${HOST}:${PORT}/`);
    console.log("Pressione Ctrl+C para encerrar.\n");
  });
  await startWatcher();

  const shutdown = () => {
    try {
      watcher?.close();
    } catch {
      // Ignora.
    }
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();
