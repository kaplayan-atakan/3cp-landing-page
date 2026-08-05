import { createBrowserRouter } from "react-router-dom";
import { routes } from "./routes";

/**
 * İstemci tarafı router.
 *
 * Rota tablosunun kendisi `src/routes.tsx`'te ve prerender ile PAYLAŞILIYOR —
 * `createBrowserRouter` `history`ye dokunduğu için tablo burada duramaz; build
 * sırasında Node içinde `document is not defined` alırdık.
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
export const router = createBrowserRouter(routes);
