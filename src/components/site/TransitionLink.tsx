import { type ComponentProps } from "react";
import { Link, useViewTransitionState } from "react-router-dom";
import { usePrefersReducedMotion } from "../../hooks";

/**
 * Rota geçişini View Transitions API'sine bağlayan `<Link>` sarmalayıcısı.
 *
 * Geçişi react-router'ın kendi `viewTransition` prop'u sürüyor. Elle
 * `document.startViewTransition(() => flushSync(() => navigate(to)))` YOLU
 * DENENDİ VE ÖLÇÜLDÜ: `<BrowserRouter>` (declarative) modunda `navigate`
 * history'yi itip state'i bir abonelik üzerinden güncellediği için flushSync o
 * güncellemeyi yakalamıyordu — eski ve yeni anlık görüntünün İKİSİ DE eski
 * sayfa oluyor, geçiş 500ms boyunca aynı içeriği kendisiyle çaprazlıyordu.
 * Çözüm data router'a geçmek oldu (bkz. App.tsx); router artık DOM
 * güncellemesiyle anlık görüntü alımını kendi senkronize ediyor.
 *
 * ÜÇ BAĞLAYICI KISIT:
 *
 * 1. **prefers-reduced-motion → geçiş TAMAMEN kapalı**, "daha yumuşak" değil.
 *    `viewTransition` prop'u hiç verilmez, yani router normal gezinme yapar.
 *    CSS tarafında da ikinci bir kapı var (index.css) — çünkü sayfanın global
 *    reduced-motion bloğu `*` ile yazılmış ve `*` pseudo-element EŞLEŞTİRMEZ.
 *
 * 2. **Progressive enhancement.** API yoksa router prop'u sessizce yok sayar ve
 *    gezinme normal gezinme olur. `<Link>` semantiği (orta tık, Ctrl/Cmd+tık,
 *    sağ tık, "yeni sekmede aç") hiç ellenmediği için olduğu gibi korunur.
 *
 * 3. Süre ve eğri CSS'te, `3cp-motion-language`'ın izin verdiği banttan gelir —
 *    bu dosyada hiçbir süre/easing sabiti yok.
 */

interface TransitionLinkProps extends ComponentProps<typeof Link> {
  /**
   * Verilirse, geçiş SÜRERKEN bağlantıya `vt-kaynak` sınıfı basılır ve
   * içindeki `[data-vt-target]` öğesi paylaşılan `view-transition-name`i alır
   * (karşılığı index.css'te). Tarayıcı aynı adı iki sayfada eşleştirip
   * aralarında morph eder — apple-design §7 "etkileşimi kaynağına çıpala".
   *
   * Sınıf yaklaşımı ref/effect yerine seçildi: `useViewTransitionState` zaten
   * router'ın geçişi başlattığı render'da true dönüyor, yani ad hem ESKİ hem
   * YENİ anlık görüntü alınmadan önce yerinde oluyor. Effect ile yazılsaydı
   * eski görüntü adsız yakalanır ve morph hiç kurulmazdı.
   */
  sharedName?: boolean;
}

export function TransitionLink({
  sharedName = false,
  to,
  className = "",
  onClick,
  ...rest
}: TransitionLinkProps) {
  const reducedMotion = usePrefersReducedMotion();
  const hedef = typeof to === "string" ? to : "";
  const geciyor = useViewTransitionState(hedef);

  const paylasimSinifi = sharedName && geciyor ? " vt-kaynak" : "";

  /*
   * Kaydırma sıfırlaması gezinmeden ÖNCE, burada yapılır.
   *
   * Ölçülen sıralama (performance.now, gerçek koşu):
   *     cb-basi   5699
   *     cb-sonu   5702   y=162   ← router'ın geri çağrımı bitti, kaydırma DURUYOR
   *     scrollTo  5718           ← SiteShell'in layout effect'i 16ms GEÇ kaldı
   *     ready     5761   y=162   ← yeni görüntü 162px kaydırılmış hâlde alındı
   *
   * Sonuç: yeni sayfa eski kaydırma konumunda fotoğraflanıyor, içerik geçiş
   * boyunca ~104px yukarı kaymış görünüyor ve `main`in dev anlık görüntüsü
   * yapışkan başlığın üstüne biniyordu. React'in commit'i geri çağrımın
   * dışında kaldığı için layout effect'e güvenilemiyor.
   *
   * `<Link>` kendi `onClick`ini bizimkinden SONRA çalıştırdığı için burası
   * gezinme başlamadan önceki son senkron nokta. Her iki anlık görüntü de
   * kaydırma 0'dayken alınır, geçiş hizalı olur.
   */
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (!reducedMotion) window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <Link
      to={to}
      viewTransition={!reducedMotion}
      onClick={handleClick}
      className={`${className}${paylasimSinifi}`}
      {...rest}
    />
  );
}
