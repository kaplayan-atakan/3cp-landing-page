import { useIsomorphicLayoutEffect } from "../../hooks";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { MODULES } from "../../data/modules";
import { CONTACT_EMAIL } from "../../data/content";
import { PRESS, PRESS_LINK } from "./bits";

const NAV = [
  { to: "/hakkinda", label: "Hakkında" },
  { to: "/moduller", label: "Modüller" },
  { to: "/sunum", label: "Sunum" },
  { to: "/guvenlik", label: "Güvenlik" },
  { to: "/sss", label: "SSS" },
  { to: "/iletisim", label: "İletişim" },
];

/**
 * Rota değiştiğinde sayfayı başa alır ve odağı ana içeriğe taşır.
 *
 * İkincisi çoğu SPA'de atlanır ve klavye/ekran okuyucu kullanıcısı için
 * gezinmeyi bozar: bağlantıya basıldığında odak eski sayfanın bağlantısında
 * kalır, yeni içerik "duyulmaz". `smooth` kullanılmaz — kullanıcı zaten
 * gezinmeyi kendi tetikledi, bir de kaydırma animasyonu izlemesi gerekmez.
 */
function useRouteChange(mainRef: React.RefObject<HTMLElement>) {
  const { pathname } = useLocation();
  const ilk = useRef(true);

  // `useLayoutEffect`, `useEffect` DEĞİL — ve bu View Transitions yüzünden.
  // Router rota değişimini `startViewTransition` geri çağrımı içinde senkron
  // uyguluyor; yeni anlık görüntü o geri çağrım biter bitmez alınıyor. Pasif
  // effect o ana kadar çalışmadığı için kaydırma sıfırlaması GEÇ kalıyor ve
  // yeni sayfa eski kaydırma konumunda fotoğraflanıyordu (ölçüldü: geçiş
  // ortasında sayfa 162px aşağıdan başlamış görünüyordu). Layout effect aynı
  // senkron commit içinde koşar, yani görüntü alınmadan önce.
  useIsomorphicLayoutEffect(() => {
    if (ilk.current) {
      ilk.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  // Odak taşıma görsel değil, erişilebilirlik işi; geçişin karesine girmesi
  // gerekmiyor, bu yüzden pasif effect'te kalıyor.
  useEffect(() => {
    if (ilk.current) return;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, mainRef]);
}

/**
 * Yatay kayan şeridin kenar solması (apple-design §12 "scroll edge effects",
 * §8 "hareketin yönünü işaret et").
 *
 * Şerit `scrollbar-width: none` ile scrollbar'ını da gizliyor; kenarda daha
 * fazla bağlantı olduğuna dair başka hiçbir ipucu yoktu — içerik sert kırpılıp
 * bitiyordu.
 *
 * Maske KOŞULLUDUR ve yalnız gerçekten taşan kenarda görünür. Koşulsuz maske
 * taşma olmayan genişliklerde ilk bağlantının solunu boşuna soldurur; ölçüldü:
 * 390px'te scrollWidth === clientWidth (335 = 335), 320px'te 304 > 265. Yani
 * "her zaman solt" çözümü yaygın telefon genişliğinde saf bir gerileme olurdu.
 *
 * Maske statiktir — animasyonlanmaz, `3cp-motion-language` §1'in "filter/mask
 * statik kullan" kuralına uyar. md'den itibaren taşma zaten yok, maske kendi
 * kendine kapanır.
 */
function useEdgeFade(ref: React.RefObject<HTMLElement>) {
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      // 1px tolerans: kesirli piksel genişliklerinde tam eşitlik yakalanmaz.
      setEdges({ start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [ref]);

  return edges;
}

function Header() {
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const edges = useEdgeFade(navRef);
  const maskImage =
    edges.start || edges.end
      ? `linear-gradient(to right, ${edges.start ? "transparent" : "#000"}, #000 16px, #000 calc(100% - 16px), ${edges.end ? "transparent" : "#000"})`
      : undefined;

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setStuck(window.scrollY > 8);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    // `material-chrome`: içerik ALTINDAN akan yarı saydam katman (apple-design
    // §12). Sınıfın tek işi, prefers-reduced-transparency açıkken yüzeyi opak
    // hâle getirmek — karşılığı src/index.css'te.
    <header
      // `view-transition-name`: kabuk rota geçişinde kıpırdamaz — karşılığı
      // index.css'te. Çerçevenin sabit kalması, hareketin taşıdığı bilgiyi
      // "içerik değişti"ye indirger (apple-design §7).
      style={{ viewTransitionName: "site-basligi" }}
      className={`material-chrome sticky top-0 z-40 bg-surface-page/85 backdrop-blur-md transition-colors duration-medium ease-smooth ${
        stuck ? "border-b border-edge-subtle" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-container flex-wrap items-center gap-x-8 gap-y-1 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className={`inline-flex min-h-[44px] items-center font-display text-[1.28rem] font-bold tracking-[-0.02em] [font-variation-settings:'wdth'_118,'wght'_700] ${PRESS}`}
        >
          3CP<span className="text-accent-fg">.</span>
        </Link>

        {/* Mobilde linkler GİZLENMEZ, ikinci satırda yatay kayan şeride döner.
            Gizlemek gezinmeyi tamamen yok ederdi. Kenar solması için
            `useEdgeFade`'in başındaki nota bak. */}
        <nav
          ref={navRef}
          aria-label="Ana menü"
          style={{ maskImage, WebkitMaskImage: maskImage }}
          className="order-3 -mx-1 w-full overflow-x-auto px-1 [scrollbar-width:none] md:order-none md:ml-auto md:w-auto md:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-6 md:gap-7">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  className={({ isActive }) =>
                    `relative block whitespace-nowrap py-3 text-[0.94rem] ${PRESS_LINK} ${
                      isActive
                        ? "text-content-primary"
                        : "text-content-secondary hover:text-content-primary"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {n.label}
                      {/* Giriş ve çıkış AYNI yolda: aynı özellik, aynı iki
                          değer, aynı eğri (apple-design §7). Süre 300ms'den
                          150ms'e indi — bir durum göstergesi mikro etkileşimdir
                          (`3cp-motion-language` §2: 150-250ms bandı). */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-1.5 h-[2px] rounded-full bg-brand transition-transform duration-fast ease-smooth ${
                          isActive ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          to="/iletisim"
          className={`ml-auto inline-flex min-h-[44px] items-center rounded-[10px] border border-edge-default px-4 text-[0.94rem] font-semibold hover:bg-neutral-900/[0.04] md:ml-0 ${PRESS}`}
        >
          Demo talep et
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer
      style={{ viewTransitionName: "site-altligi" }}
      className="mt-24 border-t border-edge-subtle"
    >
      <div className="mx-auto max-w-container px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="font-display text-[1.28rem] font-bold tracking-[-0.02em] [font-variation-settings:'wdth'_118,'wght'_700]">
              3CP<span className="text-accent-fg">.</span>
            </p>
            <p className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-content-secondary">
              Merkezi Müşteri Kontrol Paneli. Çok şubeli restoran zincirleri
              için müşteri sesi, tek panelde.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={`mt-4 inline-block font-mono text-[0.8rem] tracking-[0.06em] text-content-secondary underline decoration-edge-default underline-offset-4 hover:text-content-primary ${PRESS_LINK}`}
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          <nav aria-label="Modüller">
            <p className="font-mono text-[0.8rem] tracking-[0.06em] text-content-subtle">
              Modüller
            </p>
            <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((m) => (
                <li key={m.slug}>
                  <Link
                    to={`/moduller/${m.slug}`}
                    className={`text-[0.92rem] text-content-secondary hover:text-content-primary ${PRESS_LINK}`}
                  >
                    {m.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-12 border-t border-edge-subtle pt-6 font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle">
          © 2026 3CP
        </p>
      </div>
    </footer>
  );
}

export function SiteShell() {
  const mainRef = useRef<HTMLElement>(null);
  useRouteChange(mainRef);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-surface-default focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-overlay focus:outline focus:outline-2 focus:outline-accent"
      >
        İçeriğe geç
      </a>
      <Header />
      {/* tabIndex={-1}: rota değişiminde programatik odak hedefi. Klavye
          sırasına girmez, yalnız odaklanabilir olur. */}
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        // Rota geçişinde solup ölçeklenen tek katman burası; kabuk sabit kalır.
        style={{ viewTransitionName: "sayfa-govdesi" }}
        className="focus:outline-none"
      >
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
