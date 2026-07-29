import { Navigate, Route, Routes } from 'react-router-dom';
import { SiteShell } from './components/site/SiteShell';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Modules } from './pages/Modules';
import { ModuleDetail } from './pages/ModuleDetail';
import { Demo } from './pages/Demo';
import { Contact } from './pages/Contact';

/**
 * Rota tablosu — çok sayfalı kurumsal tanıtım sitesi.
 *
 * 13 modülün her biri kendi adresinde yaşar (`/moduller/anket` gibi); tek
 * uzun sayfa yerine ayrı sayfa seçildi çünkü modüller birbirinden bağımsız
 * okunabilir ve her biri kendi başına arama sonucu olabilmeli.
 *
 * Statik barındırma notu: BrowserRouter gerçek yollar üretir, bu yüzden sunucu
 * tarafında bilinmeyen yolların index.html'e düşürülmesi (SPA fallback) ŞARTTIR
 * — yoksa /moduller/anket adresine doğrudan girildiğinde 404 alınır.
 * Caddy tarafındaki karşılığı `try_files {path} /index.html`.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<SiteShell />}>
        <Route index element={<Home />} />
        <Route path="hakkinda" element={<About />} />
        <Route path="moduller" element={<Modules />} />
        <Route path="moduller/:slug" element={<ModuleDetail />} />
        <Route path="sunum" element={<Demo />} />
        <Route path="iletisim" element={<Contact />} />
        {/* Bilinmeyen yol sessiz boş sayfa değil, ana sayfa. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
