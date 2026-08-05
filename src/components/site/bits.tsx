import type { CSSProperties, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Etkileşim sözlüğü — basma geri bildirimi                            */
/* ------------------------------------------------------------------ */

/*
 * apple-design §1 (Response): vurgu bırakmada değil, parmağın DEĞDİĞİ anda
 * gelir. `:active` pointer-down'da tetiklenir, bu yüzden CSS tek başına
 * yeterlidir — JS gerekmez.
 *
 * Süre kararı, 3CP kısıtı altında: apple-design basma için ~100ms öneriyor.
 * `3cp-motion-language` §2 "yeni sabit süre yazma — token kullan" diyor ve
 * repoda 100ms token'ı YOK. En yakın izinli değer `--motion-duration-instant`
 * (120ms); apple'ın 100ms'i oraya sıkıştırıldı. Hover ise mikro etkileşim
 * bandının (150-250ms) tabanı olan `fast` = 150ms'e çekildi — repo bugüne
 * kadar hover'ı `medium` = 300ms ile yapıyordu, bandın dışında.
 *
 * `transition-all` bilinçli olarak kullanılmıyor (§10 kırmızı bayrak): neyin
 * geçiş yaptığı tek tek adlandırılır, yoksa odak halkası da geçiş yapar.
 */

/** Butonlar ve pill CTA'lar — basmada 0.97'ye çöker. */
export const PRESS =
  "transition-[transform,background-color,border-color,color] duration-fast ease-smooth motion-safe:active:scale-[0.97] active:duration-instant";

/**
 * Metin bağlantıları. Ölçek küçültmek satır içi metinde titreme gibi okunur;
 * burada geri bildirim mürekkebin ANINDA koyulaşmasıdır — hover hedefiyle
 * aynı renk, ama 120ms'de ve bırakmayı beklemeden.
 */
export const PRESS_LINK =
  "transition-[color,text-decoration-color,background-color] duration-fast ease-smooth active:text-content-primary active:decoration-content-primary active:duration-instant";

/**
 * Kart büyüklüğündeki bağlantı yüzeyleri. 0.97 bir kartta abartılı kaçar;
 * 0.99 yeter. Basma ayrıca hover kaldırmasını geri alır — parmak yüzeyi
 * yukarı değil, AŞAĞI iter (apple-design §8: ara kareler sonucu işaret eder).
 */
export const PRESS_CARD =
  "transition-transform duration-fast ease-smooth motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.99] active:duration-instant";

/** Sayfa üstü: mono etiket + geniş display başlık + isteğe bağlı giriş metni. */
export function PageHead({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-container px-5 pb-14 pt-16 sm:px-8 sm:pt-20 lg:px-12">
      <p className="mb-5 flex items-center gap-3 font-mono text-[0.8rem] tracking-[0.06em] text-content-subtle">
        <span
          aria-hidden="true"
          className="h-[2px] w-7 rounded-full bg-brand"
        />
        {eyebrow}
      </p>
      {/* Tracking boyuta göre kademelenir (apple-design §15): harfler büyüdükçe
          aralarındaki boşluk optik olarak açılır, bu yüzden tek bir em değeri
          ölçeğin bir ucunda daima yanlıştır. 2.4rem→4.6rem aralığı üç kademeye
          bölündü. Leading zaten boyutla ters çalışıyordu (0.98), korundu. */}
      <h1 className="max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.014em] sm:tracking-[-0.019em] lg:tracking-[-0.024em] [font-variation-settings:'wdth'_114,'wght'_700]">
        {title}
      </h1>
      {lede && (
        <p className="mt-6 max-w-[62ch] text-[clamp(1.05rem,0.99rem+0.45vw,1.32rem)] leading-[1.55] text-content-secondary">
          {lede}
        </p>
      )}
      {children}
    </header>
  );
}

/** Bölüm sarmalayıcı — dikey nefes TEK yerden gelir. */
export function Section({
  children,
  className = "",
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={`mx-auto max-w-container px-5 py-14 sm:px-8 sm:py-16 lg:px-12 ${className}`}
    >
      {children}
    </section>
  );
}

export function SectionTitle({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="mb-8 max-w-[24ch] font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.012em] lg:tracking-[-0.018em] [font-variation-settings:'wdth'_110,'wght'_600]"
    >
      {children}
    </h2>
  );
}

/** Kart yüzeyi — L2, saç teli kenar, iki katmanlı indigo gölge. */
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[14px] border border-edge-subtle bg-surface-default shadow-raised ${className}`}
    >
      {children}
    </div>
  );
}

/** Aqua zeminli faz rozeti — üstünde DAİMA indigo (7.69:1). */
export function FazBadge({ faz }: { faz: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-brand-subtle px-2.5 py-1 font-mono text-[0.72rem] tracking-[0.06em] text-on-brand">
      {faz}
    </span>
  );
}

/** Vurgu: aqua metnin ALTINA yüzey olarak serilir, mürekkep indigo kalır. */
export function Mark({ children }: { children: ReactNode }) {
  return <span className="mark-aqua">{children}</span>;
}

/**
 * Scroll ile sürülen giriş sarmalayıcısı.
 *
 * Tüm iş `.akis` sınıfında ve CSS'te (bkz. index.css) — burada JS yok, gözlemci
 * yok, durum yok. Bu bileşen yalnız kademeleme değişkenini bağlıyor.
 *
 * `sira` ızgaradaki konumdur; her adım animasyonun scroll aralığını biraz
 * kaydırır, yani kartlar sırayla çözülür. 6'da sınırlanıyor: 13 modüllük bir
 * ızgarada 13. kartın gecikmesi öğeyi görünürlük aralığının dışına iterdi ve
 * kart hiç çözülmemiş görünürdü.
 */
export function Akis({
  children,
  sira = 0,
  className = "",
}: {
  children: ReactNode;
  sira?: number;
  className?: string;
}) {
  const gecikme = Math.min(sira, 6) * 3;
  return (
    <div
      className={`akis ${className}`}
      style={
        gecikme
          ? ({ "--akis-gecikme": `${gecikme}%` } as CSSProperties)
          : undefined
      }
    >
      {children}
    </div>
  );
}

/**
 * "Bu veri sahte" rozeti.
 *
 * Adadan hasat edildi ve bilerek korundu: örnek panel göstermek meşru, ama
 * ziyaretçinin onu canlı veri sanması değil. Ürünün henüz canlı müşterisi yok;
 * gerçek gibi duran bir tablo, sitenin dürüstlük çizgisini bozar.
 */
export function DemoBadge({
  label,
  zemin = "koyu",
}: {
  label: string;
  /** Rozet iki farklı yüzeyde duruyor; renkler her ikisinde ayrı ölçüldü. */
  zemin?: "koyu" | "acik";
}) {
  const stil =
    zemin === "koyu"
      ? "border-white/20 text-white/70"
      : "border-edge-subtle text-content-secondary";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.68rem] tracking-[0.06em] ${stil}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
      {label}
    </span>
  );
}
