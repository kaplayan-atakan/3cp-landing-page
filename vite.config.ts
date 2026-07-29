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
export default defineConfig({
  plugins: [react()],
  base: '/',
});
