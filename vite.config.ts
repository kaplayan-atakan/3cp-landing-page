import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Site artık `hi.3cp.app` KÖK alan adından servis ediliyor, GitHub Pages'in
 * `/3cp-landing-page/` alt yolundan değil. Bu yüzden base her ortamda '/'.
 *
 * Eskiden build ve preview için alt yol basılıyordu; kök alan adına taşınırken
 * bu değiştirilmeseydi tüm asset istekleri `/3cp-landing-page/assets/...`
 * adresine gidip 404 dönerdi — sayfa açılır, stil ve script'ler gelmezdi.
 *
 * Çok sayfalı yapı notu: BrowserRouter gerçek yollar üretir (`/moduller/anket`).
 * Statik sunucuda bilinmeyen yolların index.html'e düşürülmesi ŞARTTIR;
 * Caddy tarafında `try_files {path} /index.html` ile sağlanıyor.
 */
export default defineConfig(({ isPreview }) => ({
  plugins: [
    react(),
    {
      // `vite preview`i ÜRETİMLE aynı hizaya getirir.
      //
      // Prerender her rotayı `dist/<yol>/index.html` olarak yazıyor. Caddy
      // `try_files {path} {path}/index.html` ile uzantısız adresi o dosyaya
      // bağlıyor; preview'in altındaki sirv bunu YAPMIYOR — yalnız sondaki
      // eğik çizgiyle çalışıyordu (ölçüldü: /hakkinda 404, /hakkinda/ 200).
      //
      // Bu fark testi yalancı yapardı: kapı yeşil yanarken canlıda her iç
      // sayfa 404 dönebilirdi. Ara katman uzantısız yolu eğik çizgiye
      // çeviriyor, gerisini sirv'in dizin index'i hallediyor.
      name: '3cp-prerender-preview',
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          // @types/node kurulu değil (bkz. tsconfig.node.json); Vite'ın
          // IncomingMessage shim'inde `url` alanı tanımlı değil. Bir tip
          // paketi eklemek yerine burada daraltıyoruz — tek kullanım yeri.
          const istek = req as unknown as { url?: string };
          const [yol, sorgu] = (istek.url ?? '/').split('?');
          // Uzantısı olan (asset) ve zaten eğik çizgiyle biten yollara dokunma.
          if (yol && !yol.endsWith('/') && !/\.[a-z0-9]+$/i.test(yol)) {
            istek.url = yol + '/' + (sorgu ? '?' + sorgu : '');
          }
          next();
        });
      },
    },
  ],
  base: '/',

  // `vite preview` ÜRETİMİ TAKLİT ETMELİ. Prerender'dan sonra site artık bir
  // MPA: her rotanın kendi index.html'i var ve bilinmeyen yol 404 olmalı.
  // Varsayılan 'spa' modunda preview her yolu kök index.html'e düşürüyordu —
  // yani /moduller/anket testte ANA SAYFAYI döndürüyordu ve prerender'ın
  // bozulduğu fark edilmezdi (ölçüldü: yanlış <title>, 25820 bayt gövde).
  //
  // Dev sunucusunda prerender çıktısı YOK, orada SPA fallback ŞART — yoksa
  // `npm run dev` ile /moduller/anket açılmazdı. Ayrımı Vite'ın kendi
  // `isPreview` bayrağı yapıyor; ortam değişkenine ya da @types/node'a gerek
  // kalmıyor.
  appType: isPreview ? 'mpa' : 'spa',
}));
