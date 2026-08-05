import { expect, test, type Page } from "@playwright/test";

/**
 * Data router göçünün duman testi.
 *
 * Sınanan dört şey, hepsi göçün kırabileceği şeyler:
 *   1. `src/App.tsx`'teki rota kayıtlarının hepsi doğru sayfayı açıyor mu
 *   2. `path="*"` catch-all'ı hâlâ ana sayfaya yönlendiriyor mu
 *   3. Tarayıcı geri düğmesi (history) doğru çalışıyor mu
 *   4. `prefers-reduced-motion: reduce` altında `document.startViewTransition`
 *      HİÇ çağrılmıyor mu — `TransitionLink`'in birinci kapısı
 *
 * (4) tek başına boş bir kapı olurdu: reduced-motion'da sayaç 0 çıkar, ama
 * sayaç hiç artmıyorsa da 0 çıkar, tercih hiç emüle edilmediyse de 0 çıkardı.
 * Bu yüzden yanında İKİ koruma var: pozitif kontrol ("normal modda ÇAĞRILIYOR")
 * ve testin kendi içinde medya sorgusunun gerçekten eşleştiğinin doğrulanması.
 */

/** `src/App.tsx` rota tablosunun birebir karşılığı — 6 gerçek rota. */
const ROTALAR = [
  { yol: "/", h1: "Şubeler dağınık" },
  { yol: "/hakkinda", h1: "Bir panel değil, müşteri katmanının tamamı" },
  { yol: "/moduller", h1: "On üç modül, tek çekirdek" },
  { yol: "/moduller/kimlik-ve-yetki", h1: "Kimlik ve Yetki" },
  { yol: "/sunum", h1: "Bir yanıtın panele düşene kadarki yolu" },
  { yol: "/guvenlik", h1: "Veri güvenliği ve KVKK" },
  { yol: "/sss", h1: "Sık sorulanlar" },
  { yol: "/iletisim", h1: "Demo talep edin" },
] as const;

/** Dizindeki kartın hedefi; footer'da da aynı href var, o yüzden `main` kapsamı. */
const MODUL_YOLU = "/moduller/kimlik-ve-yetki";

/**
 * `document.startViewTransition` sayacı.
 *
 * `addInitScript` ile sayfanın KENDİ script'lerinden önce kurulur; react-router
 * çağrıyı kendi güncelleme döngüsünde yaptığı için sarmalayıcı yerinde olmazsa
 * çağrı görülmezdi. Orijinal fonksiyon aynen çağrılır — enstrüman davranışı
 * değiştirmez, yalnız sayar.
 */
function vtEnstrumani() {
  const w = window as unknown as { __vtCagri: number };
  w.__vtCagri = 0;
  const orijinal = document.startViewTransition;
  if (typeof orijinal === "function") {
    document.startViewTransition = function (
      this: Document,
      ...args: Parameters<Document["startViewTransition"]>
    ) {
      w.__vtCagri += 1;
      return orijinal.apply(this, args);
    };
  }
}

async function vtSayaci(page: Page): Promise<number> {
  return page.evaluate(
    () => (window as unknown as { __vtCagri?: number }).__vtCagri ?? -1,
  );
}

async function vtApiVarMi(page: Page): Promise<boolean> {
  return page.evaluate(
    () => typeof document.startViewTransition === "function",
  );
}

async function reduceEsliyorMu(page: Page): Promise<boolean> {
  return page.evaluate(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
}

test.describe("rota tablosu", () => {
  for (const { yol, h1 } of ROTALAR) {
    test(`${yol} → doğru h1`, async ({ page }) => {
      const yanit = await page.goto(yol);
      // SPA fallback: `/moduller/:slug` adresine DOĞRUDAN girilebilmeli.
      expect(yanit?.status(), `${yol} HTTP durumu`).toBe(200);

      const baslik = page.locator("h1");
      // Sayfa başına tek h1 — belge ana hattı invaryantı.
      await expect(baslik).toHaveCount(1);
      await expect(baslik).toContainText(h1);
    });
  }

  // Eski davranış `<Navigate to="/" replace />` idi: her uydurma adres 200 ve
  // ana sayfa döndürüyordu. İki sorunu vardı — ziyaretçi yanlış adrese
  // gittiğini öğrenemiyordu, ve arama motoru sonsuz sayıda "geçerli" URL
  // görebiliyordu (soft-404). Artık durum kodu gerçek.
  test("bilinmeyen yol 404 DURUM KODU döndürür", async ({ page }) => {
    const yanit = await page.goto("/bilinmeyen-yol");
    expect(yanit?.status()).toBe(404);
  });

  test("404 sayfası dolu içerik taşır ve noindex'tir", async ({ page }) => {
    await page.goto("/404.html");
    await expect(page.locator("h1")).toContainText("Bu adreste bir sayfa yok");
    // İndekslenmemesi gereken tek sayfa bu; sitemap'te de yok.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });

  // Prerender kapısı: her rota JS ÇALIŞMADAN da dolu HTML dönmeli. Bu testin
  // olmaması, prerender adımının sessizce bozulup sitenin boş `<div id="root">`
  // servis etmeye dönmesi demekti — sayfa tarayıcıda çalışmaya devam ettiği
  // için de kimse fark etmezdi.
  test("prerender: JS'siz istemci dolu içerik ve sayfaya özgü başlık alır", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const sayfa = await context.newPage();
    try {
      await sayfa.goto("/moduller/anket");
      await expect(sayfa.locator("h1")).toContainText("Anket ve NPS");
      await expect(sayfa).toHaveTitle(/Anket ve NPS/);

      await sayfa.goto("/");
      await expect(sayfa).toHaveTitle(/Merkezi Müşteri Kontrol Paneli/i);
    } finally {
      await context.close();
    }
  });
});

test.describe("history", () => {
  test("geri düğmesi dizine döner", async ({ page }) => {
    await page.goto("/moduller");
    await page.locator(`main a[href="${MODUL_YOLU}"]`).first().click();

    await expect(page).toHaveURL(new RegExp(`${MODUL_YOLU}$`));
    await expect(page.locator("h1")).toContainText("Kimlik ve Yetki");

    await page.goBack();

    await expect(page).toHaveURL(/\/moduller$/);
    await expect(page.locator("h1")).toContainText("On üç modül, tek çekirdek");
  });
});

test.describe("View Transitions kapısı", () => {
  /**
   * POZİTİF KONTROL. Bu test olmadan aşağıdaki reduced-motion testi boş bir
   * kapıdır: sayacın çalıştığını ve geçişin normalde GERÇEKTEN kurulduğunu
   * yalnız bu doğrular.
   */
  test("normal modda startViewTransition ÇAĞRILIR", async ({ page }) => {
    await page.addInitScript(vtEnstrumani);
    await page.goto("/moduller");

    // Enstrümanın ölçebileceği bir API yoksa test sessizce yeşile dönmemeli.
    expect(await vtApiVarMi(page), "Chromium'da API bulunmalı").toBe(true);
    expect(await reduceEsliyorMu(page), "bu test normal mod olmalı").toBe(
      false,
    );
    expect(await vtSayaci(page), "enstrüman kuruldu").toBe(0);

    await page.locator(`main a[href="${MODUL_YOLU}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${MODUL_YOLU}$`));

    expect(await vtSayaci(page)).toBeGreaterThan(0);
  });

  /**
   * TERCİH `page.emulateMedia` İLE KURULUYOR, `test.use({ reducedMotion })` İLE
   * DEĞİL — ve bu kasıtlı.
   *
   * Playwright 1.62.1'de `reducedMotion` bir *fixture seçeneği* olarak (ne
   * `playwright.config.ts` `use` bloğunda, ne dosya/`describe` düzeyinde
   * `test.use` ile) uygulanmıyor: sayfada
   * `matchMedia('(prefers-reduced-motion: reduce)').matches` **false** kalıyor.
   * Aynı sürümde `browser.newContext({ reducedMotion })` ve
   * `page.emulateMedia({ reducedMotion })` çalışıyor; kontrol olarak aynı yoldan
   * verilen `colorScheme: 'dark'` uygulanıyor, yani sorun seçeneğe özgü.
   *
   * Bu testin ilk hâli `test.use` kullanıyordu ve TAM DA bu yüzden kırmızı
   * döndü: tercih hiç emüle edilmediği için geçiş normal modda çalıştı ve
   * sayaç 1 oldu. İdiomatik yazım, sessizce hiçbir şey sınamayan bir kapı
   * üretiyordu. Aşağıdaki `expect(reduceEsliyorMu)` satırı o tuzağın kalıcı
   * panzehiri: emülasyon bir gün yine kaybolursa test kırmızı döner, yeşil değil.
   */
  test("reduced-motion'da startViewTransition HİÇ çağrılmaz", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(vtEnstrumani);
    await page.goto("/moduller");

    // Kapının kendisi: tercih gerçekten emüle edildi mi?
    expect(await reduceEsliyorMu(page), "reduced-motion emülasyonu").toBe(true);
    expect(await vtApiVarMi(page), "API var ama kullanılmamalı").toBe(true);

    await page.locator(`main a[href="${MODUL_YOLU}"]`).first().click();

    // Gezinme normal gezinme olarak tamamlanır — "geçiş yok" ≠ "gezinme yok".
    await expect(page).toHaveURL(new RegExp(`${MODUL_YOLU}$`));
    await expect(page.locator("h1")).toContainText("Kimlik ve Yetki");

    expect(await vtSayaci(page), "reduced-motion'da geçiş sayısı").toBe(0);
  });
});
