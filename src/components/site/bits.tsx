import type { ReactNode } from 'react';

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
        <span aria-hidden="true" className="h-[2px] w-7 rounded-full bg-brand" />
        {eyebrow}
      </p>
      <h1 className="max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.022em] [font-variation-settings:'wdth'_114,'wght'_700]">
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
  className = '',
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

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-8 max-w-[24ch] font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.018em] [font-variation-settings:'wdth'_110,'wght'_600]"
    >
      {children}
    </h2>
  );
}

/** Kart yüzeyi — L2, saç teli kenar, iki katmanlı indigo gölge. */
export function Card({
  children,
  className = '',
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
