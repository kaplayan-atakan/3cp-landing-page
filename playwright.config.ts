import { defineConfig, devices } from "@playwright/test";

/**
 * Rota duman testi — data router göçünün kalıcı kapısı.
 *
 * NEDEN VAR: dilim 2'de `<BrowserRouter>` → `createBrowserRouter` göçü yapıldı
 * (gerekçe `src/App.tsx` başındaki not). Bu bir mimari değişiklikti ama
 * doğrulaması tek seferlik elle bir taramaydı; betik commit'lenmedi. Yani
 * routing bir daha sessizce kırılabilirdi. Bu yapılandırma o boşluğu kapatıyor.
 *
 * KAPSAM BİLİNÇLİ OLARAK DAR: bileşen testi, görsel regresyon veya erişilebilirlik
 * taraması YOK. Yalnız "rotalar açılıyor mu, catch-all duruyor mu, geri düğmesi
 * çalışıyor mu, reduced-motion kapısı sızdırıyor mu" — göçün kırabileceği şeyler.
 *
 * Test DEV sunucuya değil, `vite preview`e bağlanır: canlıda servis edilen
 * gerçek `dist/` çıktısı sınanır (SPA fallback davranışı dâhil, ki
 * `/moduller/:slug` adresine doğrudan girilebilmesi buna bağlı).
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retry YOK: bu testler deterministik olmalı. Yeşile boyayan bir retry,
  // kapının kendisini yalancı yapar.
  retries: 0,
  reporter: [["list"]],

  use: {
    baseURL: "http://localhost:4173",
    trace: "off",
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  webServer: {
    // Kapı, kaynağı değil TESLİM EDİLEN çıktıyı sınar — bu yüzden `preview`,
    // dev sunucu değil.
    //
    // CI'da `build` KASITLI olarak yok. Workflow'un `build` işi dist'i zaten
    // üretti ve bu test onunla aynı işin içinde koşuyor; yeniden derlemek hem
    // koşu başına boşa ~15 sn, hem de yanlış olurdu — o zaman sınanan çıktı,
    // yayına giden çıktının bir KOPYASI olurdu. Böyle, test edilen bayt ile
    // sunucuya giden bayt birebir aynı.
    command: process.env.CI
      ? "npm run preview -- --port 4173 --strictPort"
      : "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
