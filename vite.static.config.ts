/**
 * Statik derleme: `bun run build:static` → dist/static-site/
 * Çıktı, sunucu tarafı gerektirmeden herhangi bir Apache barındırmanın kök dizinine (public_html / httpdocs) kopyalanır.
 * Alt dizine kurulum için: STATIC_BASE=/demo/ bun run build:static
 * Bu dosya Lovable yayınını etkilemez; o derleme vite.config.ts ile yapılır.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { CONSENT_DEFAULTS_SCRIPT } from "./src/lib/consent-defaults";
import { PAGES, seoTags, type PagePath } from "./src/lib/seo";

const root = path.dirname(fileURLToPath(import.meta.url));
const base = (process.env["STATIC_BASE"] ?? "/").replace(/\/*$/, "/").replace(/^\/*/, "/");
/** Görsellerin indirileceği yayın adresi (Lovable'da yayınlanmış site). */
const assetOrigin = (process.env["STATIC_ASSET_ORIGIN"] ?? "https://diyartas-hizli-kargo.lovable.app").replace(/\/+$/, "");
const stub = (name: string) => path.join(root, "static-site/stubs", name);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function headTags(page: PagePath): string {
  const tags = seoTags(page);
  const lines = [
    `<title data-static-head>${esc(tags.title)}</title>`,
    ...tags.meta.map((m) => ("name" in m ? `<meta data-static-head name="${m.name}" content="${esc(m.content)}" />` : `<meta data-static-head property="${m.property}" content="${esc(m.content)}" />`)),
    `<link data-static-head rel="canonical" href="${tags.canonical}" />`,
  ];
  return lines.join("\n    ");
}

function htaccess(): string {
  return `# Diyartaş Kargo – ${base === "/" ? "kök dizin (public_html / httpdocs)" : base + " alt dizini"} için kurallar
Options -MultiViews
DirectoryIndex index.html

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase ${base}

# HTTP isteklerini aynı adresin HTTPS sürümüne kalıcı olarak yönlendir
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]

# Eski şubeler sayfası kalıcı olarak yeni adrese yönlenir
RewriteRule ^page1\\.html$ ${base}subeler [R=301,L]

# /index.html yerine kök adres kullanılır
RewriteCond %{THE_REQUEST} \\s${base}index\\.html[\\s?]
RewriteRule ^index\\.html$ ${base} [R=301,L]

# Gerçek dosya ve klasörler olduğu gibi sunulur
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Sayfaya özel başlık etiketli HTML (ör. /subeler → subeler.html)
RewriteCond %{DOCUMENT_ROOT}${base}$1.html -f
RewriteRule ^([a-z0-9-]+)/?$ $1.html [L]

# Diğer tüm adresler uygulamaya düşer (SPA fallback): doğrudan açma ve yenilemede 404 olmaz
RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
<FilesMatch "\\.html$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
`;
}

function staticSite(): Plugin {
  const assets = new Map<string, string>();
  let outDir = "";
  return {
    name: "diyartas-static-site",
    enforce: "pre",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    resolveId(source) {
      if (/(^|\/)tracking\.functions(\.ts)?$/.test(source)) return stub("tracking.functions.ts");
      if (/routes\/api\/kurumsal-portal(\.ts)?$/.test(source)) return stub("api-route.ts");
      return null;
    },
    // Lovable CDN görselleri derleme sırasında indirilir ve sitenin kendi /images/ klasöründen sunulur.
    transform(code, id) {
      if (!id.split("?")[0]?.endsWith(".asset.json")) return null;
      const pointer = JSON.parse(code) as { url: string; original_filename: string };
      assets.set(pointer.original_filename, pointer.url);
      return { code: JSON.stringify({ ...pointer, url: `${base}images/${pointer.original_filename}` }), map: null };
    },
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace("<!--CONSENT_DEFAULTS-->", `<script>${CONSENT_DEFAULTS_SCRIPT}</script>`),
    },
    async closeBundle() {
      await mkdir(path.join(outDir, "images"), { recursive: true });
      await Promise.all([...assets].map(async ([name, url]) => {
        const res = await fetch(url.startsWith("http") ? url : assetOrigin + url);
        if (!res.ok) throw new Error(`Görsel indirilemedi (${res.status}): ${name}`);
        await writeFile(path.join(outDir, "images", name), Buffer.from(await res.arrayBuffer()));
      }));
      const template = await readFile(path.join(outDir, "index.html"), "utf8");
      if (!template.includes("<!--STATIC_HEAD-->")) throw new Error("index.html içinde STATIC_HEAD işareti bulunamadı");
      for (const page of Object.keys(PAGES) as PagePath[]) {
        const file = page === "/" ? "index.html" : `${page.slice(1)}.html`;
        await writeFile(path.join(outDir, file), template.replace("<!--STATIC_HEAD-->", headTags(page)));
      }
      await writeFile(path.join(outDir, ".htaccess"), htaccess());
    },
  };
}

export default defineConfig({
  root: path.join(root, "static-site"),
  base,
  envDir: root,
  publicDir: path.join(root, "public"),
  define: { "import.meta.env.VITE_STATIC_SPA": JSON.stringify("1") },
  resolve: { alias: { "@": path.join(root, "src") }, dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"] },
  plugins: [
    staticSite(),
    react(),
    tailwindcss(),
  ],
  build: { outDir: process.env["STATIC_OUT_DIR"] ?? path.join(root, "dist/static-site"), emptyOutDir: true },
});
