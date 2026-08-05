import {
  Navigate,
  Route,
  createBrowserRouter,
  createRoutesFromElements,
} from "react-router-dom";
import { SiteShell } from "./components/site/SiteShell";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Modules } from "./pages/Modules";
import { ModuleDetail } from "./pages/ModuleDetail";
import { Demo } from "./pages/Demo";
import { Contact } from "./pages/Contact";

/**
 * Rota tablosu — çok sayfalı kurumsal tanıtım sitesi.
 *
 * 13 modülün her biri kendi adresinde yaşar (`/moduller/anket` gibi); tek
 * uzun sayfa yerine ayrı sayfa seçildi çünkü modüller birbirinden bağımsız
 * okunabilir ve her biri kendi başına arama sonucu olabilmeli.
 *
 * Statik barındırma notu: gerçek yollar üretilir, bu yüzden sunucu tarafında
 * bilinmeyen yolların index.html'e düşürülmesi (SPA fallback) ŞARTTIR — yoksa
 * /moduller/anket adresine doğrudan girildiğinde 404 alınır. Caddy tarafındaki
 * karşılığı `try_files {path} /index.html`. Bu, data router'a geçişten
 * etkilenmez: değişen yalnız router'ın kurulma biçimi, üretilen URL'ler değil.
 *
 * NEDEN `<BrowserRouter>` DEĞİL, `createBrowserRouter`:
 * View Transitions'ı sürmenin tek doğru yolu bu. `<Link viewTransition>`
 * yalnız **data router** modunda çalışıyor; geçişi başlatan kod router'ın
 * kendi güncelleme döngüsünde. Declarative modda elle
 * `document.startViewTransition(() => flushSync(() => navigate(to)))` denendi
 * ve ÖLÇÜLDÜ: `navigate` deklaratif modda `history`yi itip state'i bir abonelik
 * üzerinden güncellediği için flushSync o güncellemeyi yakalamıyor — sonuç,
 * eski ve yeni anlık görüntünün İKİSİ DE eski sayfa oluyordu (aynı yükseklik,
 * 2391px, ölçüldü) ve geçiş 500ms boyunca aynı içeriği kendisiyle çaprazlıyordu.
 * Data router bu senkronizasyonu kendi içinde doğru yapıyor.
 */
export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<SiteShell />}>
      <Route index element={<Home />} />
      <Route path="hakkinda" element={<About />} />
      <Route path="moduller" element={<Modules />} />
      <Route path="moduller/:slug" element={<ModuleDetail />} />
      <Route path="sunum" element={<Demo />} />
      <Route path="iletisim" element={<Contact />} />
      {/* Bilinmeyen yol sessiz boş sayfa değil, ana sayfa. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>,
  ),
);
