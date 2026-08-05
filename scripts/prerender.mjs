// Build sonrası prerender — her rota için dolu HTML üretir.
//
// Girdi:  dist/index.html          (istemci build'inin şablonu)
//         dist-ssr/entry-server.js (SSR build'i)
// Çıktı:  dist/<yol>/index.html    her rota için
//         dist/404.html            bilinmeyen adres, noindex
//         dist/sitemap.xml, dist/robots.txt
//
// Neden elle yazıldı, hazır bir eklenti değil: react-router 7 zaten
// `createStaticHandler` veriyor ve `renderToString` react-dom'un parçası.
// Yeni bir bağımlılık eklemeden tam kontrol elde ediliyor.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const SSR = "dist-ssr/entry-server.js";

/** HTML öznitelik değeri için kaçış — açıklamalarda tırnak ve & geçebiliyor. */
function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Şablondaki tek bir etiketi değiştirir.
 * Bulamazsa SESSİZ GEÇMEZ, hata atar: index.html değişip de etiket adı
 * kaydığında prerender'ın eski meta ile yayına devam etmesi, düzeltilmesi en zor
 * hata sınıfıdır — build'i durdurmak doğrusu.
 */
function replaceTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(
      `prerender: index.html içinde "${label}" bulunamadı. Şablon değişti mi?`,
    );
  }
  return html.replace(pattern, replacement);
}

function buildHtml(template, { markup, meta, url, noindex }) {
  let html = template;

  html = replaceTag(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${esc(meta.title)}</title>`,
    "<title>",
  );
  html = replaceTag(
    html,
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${esc(meta.description)}" />`,
    'meta[name=description]',
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"[^>]*\/>/,
    `<link rel="canonical" href="${esc(url)}" />`,
    "link[rel=canonical]",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"[^>]*\/>/,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    "og:title",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    "og:description",
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"[^>]*\/>/,
    `<meta property="og:url" content="${esc(url)}" />`,
    "og:url",
  );

  if (noindex) {
    html = html.replace(
      "</head>",
      '    <meta name="robots" content="noindex, follow" />\n  </head>',
    );
  }

  // Gövde: boş kök yerine render edilmiş işaretleme.
  //
  // İstemci tarafı BİLEREK `createRoot` kalıyor, `hydrateRoot` değil: hydration
  // sunucu ve istemci çıktısının birebir eşleşmesini ister, ama
  // `usePrefersReducedMotion` sunucuda her zaman `false` döner (Node'da
  // matchMedia yok) ve tercihi açık olan kullanıcıda `true` döner. Bu, tam da
  // erişilebilirlik tercihi olan kullanıcılarda hydration uyuşmazlığı demekti.
  // createRoot işaretlemeyi atıp yeniden render eder; bedeli bir kez fazladan
  // render, karşılığı botun ve ilk boyanın dolu içerik görmesi.
  const root = '<div id="root"></div>';
  if (!html.includes(root)) {
    throw new Error("prerender: <div id=\"root\"></div> bulunamadı.");
  }
  return html.replace(root, `<div id="root">${markup}</div>`);
}

function sitemap(paths, siteUrl, metaFor) {
  const girdiler = paths
    .map((p) => {
      const { priority } = metaFor(p);
      return [
        "  <url>",
        `    <loc>${esc(siteUrl + p)}</loc>`,
        `    <priority>${priority.toFixed(1)}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    girdiler,
    "</urlset>",
    "",
  ].join("\n");
}

function robots(siteUrl) {
  return [
    "# hi.3cp.app",
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");
}

async function yaz(dosyaYolu, icerik) {
  await mkdir(dirname(dosyaYolu), { recursive: true });
  await writeFile(dosyaYolu, icerik, "utf8");
}

async function main() {
  const template = await readFile(join(DIST, "index.html"), "utf8");
  const mod = await import(pathToFileURL(SSR).href);
  const { render, allPaths, metaFor, NOT_FOUND_META, SITE_URL } = mod;

  const paths = allPaths();
  for (const p of paths) {
    const markup = await render(p);
    const html = buildHtml(template, {
      markup,
      meta: metaFor(p),
      url: SITE_URL + p,
      noindex: false,
    });
    const out = p === "/" ? join(DIST, "index.html") : join(DIST, p, "index.html");
    await yaz(out, html);
  }

  // 404: gerçek bir sayfa ama indekslenmemeli. Caddy bunu 404 durum koduyla
  // servis eder; içerik dolu olduğu için ziyaretçi çıkış kapılarını görür.
  const notFoundMarkup = await render("/__bulunamadi__");
  await yaz(
    join(DIST, "404.html"),
    buildHtml(template, {
      markup: notFoundMarkup,
      meta: { ...NOT_FOUND_META, title: NOT_FOUND_META.title + " — 3CP" },
      url: SITE_URL + "/404",
      noindex: true,
    }),
  );

  await yaz(join(DIST, "sitemap.xml"), sitemap(paths, SITE_URL, metaFor));
  await yaz(join(DIST, "robots.txt"), robots(SITE_URL));

  console.log(
    `prerender: ${paths.length} rota + 404 yazıldı, sitemap ve robots üretildi`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
