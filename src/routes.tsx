import { Route, createRoutesFromElements } from "react-router-dom";
import { SiteShell } from "./components/site/SiteShell";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Modules } from "./pages/Modules";
import { ModuleDetail } from "./pages/ModuleDetail";
import { Demo } from "./pages/Demo";
import { Contact } from "./pages/Contact";
import { Security } from "./pages/Security";
import { Faq } from "./pages/Faq";
import { NotFound } from "./pages/NotFound";

/**
 * Rota tablosu — istemci ve prerender'ın PAYLAŞTIĞI tek kaynak.
 *
 * Neden `App.tsx`'ten ayrıldı: `App.tsx` `createBrowserRouter` çağırıyor ve o
 * `history`ye, yani DOM'a dokunuyor. Prerender Node içinde koşuyor; rota
 * tablosunu App.tsx'ten okusaydı build sırasında `document is not defined`
 * alırdık. Tablo burada, router kurulumu iki tarafta ayrı.
 *
 * 13 modülün her biri kendi adresinde yaşar (`/moduller/anket` gibi); tek uzun
 * sayfa yerine ayrı sayfa seçildi çünkü modüller birbirinden bağımsız okunabilir
 * ve her biri kendi başına arama sonucu olabilmeli.
 */
export const routes = createRoutesFromElements(
  <Route element={<SiteShell />}>
    <Route index element={<Home />} />
    <Route path="hakkinda" element={<About />} />
    <Route path="moduller" element={<Modules />} />
    <Route path="moduller/:slug" element={<ModuleDetail />} />
    <Route path="sunum" element={<Demo />} />
    <Route path="guvenlik" element={<Security />} />
    <Route path="sss" element={<Faq />} />
    <Route path="iletisim" element={<Contact />} />
    {/*
      Bilinmeyen yol artık ana sayfaya YÖNLENDİRMİYOR, gerçek bir 404 sayfası
      gösteriyor. Eski davranış (`<Navigate to="/" replace />`) sessiz bir
      soft-404'tü: her uydurma adres 200 ve ana sayfa döndürüyordu, yani arama
      motoru sonsuz sayıda "geçerli" URL görebiliyordu. Sunucu tarafındaki
      karşılığı da düzeltildi — Caddy bilinmeyen yola 404 durum kodu döndürüyor.
    */}
    <Route path="*" element={<NotFound />} />
  </Route>,
);
