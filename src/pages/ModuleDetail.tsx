import { Link, Navigate, useParams } from "react-router-dom";
import { getModule, moduleNeighbours } from "../data/modules";
import {
  Card,
  FazBadge,
  PRESS_LINK,
  Section,
  SectionTitle,
} from "../components/site/bits";
import { TransitionLink } from "../components/site/TransitionLink";

/**
 * /moduller/:slug — 13 modülün tamamı bu TEK bileşenden render edilir.
 * İçerik `src/data/modules.ts`'te; burada yalnız düzen var.
 */
export function ModuleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const mod = getModule(slug);

  // Bilinmeyen slug sessizce boş sayfa göstermez, dizine döner.
  if (!mod) return <Navigate to="/moduller" replace />;

  const { prev, next } = moduleNeighbours(mod.slug);

  return (
    <>
      <header className="mx-auto max-w-container px-5 pb-12 pt-16 sm:px-8 sm:pt-20 lg:px-12">
        <nav aria-label="Konum" className="mb-6">
          <Link
            to="/moduller"
            className={`inline-flex min-h-[44px] items-center gap-2 font-mono text-[0.78rem] tracking-[0.06em] text-content-secondary hover:text-content-primary ${PRESS_LINK}`}
          >
            <span aria-hidden="true">←</span> Modüller
          </Link>
        </nav>

        <div className="mb-5">
          <FazBadge faz={mod.faz} />
        </div>

        {/* Paylaşılan öğenin HEDEF tarafı: dizinde tıklanan kartın başlığı
            buraya morph eder (apple-design §7 "anchored to its source").
            Tracking ayrıca boyuta göre kademelendi — clamp 2.3rem→4.2rem
            arasında tek bir em değeri bir uçta daima yanlış (§15). */}
        <h1
          style={{ viewTransitionName: "modul-basligi" }}
          className="max-w-[16ch] font-display text-[clamp(2.3rem,5.5vw,4.2rem)] font-bold leading-[0.99] tracking-[-0.015em] sm:tracking-[-0.019em] lg:tracking-[-0.023em] [font-variation-settings:'wdth'_114,'wght'_700]"
        >
          {mod.title}
        </h1>

        <p className="mt-5 max-w-[52ch] text-[clamp(1.1rem,1rem+0.5vw,1.45rem)] leading-[1.4] text-content-primary">
          {mod.tagline}
        </p>
      </header>

      {/* Problem + özet */}
      <Section labelledBy="ne-ise-yarar" className="!py-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-l-2 border-l-accent p-6">
            <h2
              id="ne-ise-yarar"
              className="font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle"
            >
              Hangi sıkıntıyı bitiriyor
            </h2>
            <p className="mt-3 text-[1.02rem] leading-relaxed text-content-primary">
              {mod.problem}
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle">
              Ne yapıyor
            </h2>
            <p className="mt-3 text-[1.02rem] leading-relaxed text-content-secondary">
              {mod.summary}
            </p>
          </Card>
        </div>
      </Section>

      {/* Nasıl var ediliyor */}
      <Section labelledBy="nasil">
        <SectionTitle id="nasil">Nasıl çalışıyor</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          {mod.mechanics.map((mech) => (
            <Card key={mech.title} className="p-6">
              <h3 className="font-display text-[1.12rem] font-semibold leading-tight tracking-[-0.012em] [font-variation-settings:'wdth'_108,'wght'_600]">
                {mech.title}
              </h3>
              <p className="mt-3 text-[0.96rem] leading-relaxed text-content-secondary">
                {mech.body}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Ekranlar */}
      <Section labelledBy="ekranlar">
        <SectionTitle id="ekranlar">Panel ekranları</SectionTitle>
        <Card className="overflow-hidden">
          <ul>
            {mod.screens.map((s, i) => (
              <li
                key={s.path}
                className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-4 ${
                  i > 0 ? "border-t border-edge-subtle" : ""
                }`}
              >
                <span className="text-[1rem]">{s.label}</span>
                <code className="font-mono text-[0.8rem] tracking-[0.04em] text-content-subtle">
                  {s.path}
                </code>
              </li>
            ))}
          </ul>
        </Card>

        {mod.guestSurface && (
          <div className="mt-4 rounded-[14px] bg-brand-subtle p-6">
            <p className="font-mono text-[0.78rem] tracking-[0.06em] text-on-brand/70">
              Misafire bakan yüzey
            </p>
            <p className="mt-2 text-[1rem] leading-relaxed text-on-brand">
              {mod.guestSurface}
            </p>
          </div>
        )}
      </Section>

      {/* Komşu modüller */}
      <Section className="!pt-4">
        <nav
          aria-label="Diğer modüller"
          className="flex flex-col gap-3 border-t border-edge-subtle pt-8 sm:flex-row sm:justify-between"
        >
          {prev ? (
            /* Burada `sharedName` YOK ve bu bilinçli: bu sayfanın h1'i zaten
               `modul-basligi` adını taşıyor, hedefin h1'i de taşıyacak. Ad
               aynı anda TEK öğede olabilir — komşu bağlantısına da verilseydi
               eski taraf iki adaya sahip olur ve tarayıcı geçişi tamamen iptal
               ederdi. Adsız bırakınca başlık doğrudan başlığa akıyor. */
            <TransitionLink
              to={`/moduller/${prev.slug}`}
              className="group inline-flex min-h-[44px] flex-col justify-center"
            >
              <span className="font-mono text-[0.74rem] tracking-[0.06em] text-content-subtle">
                ← Önceki
              </span>
              <span className="font-semibold transition-colors duration-fast ease-smooth group-hover:text-accent-fg group-active:text-accent-fg">
                {prev.title}
              </span>
            </TransitionLink>
          ) : (
            <span />
          )}
          {next && (
            <TransitionLink
              to={`/moduller/${next.slug}`}
              className="group inline-flex min-h-[44px] flex-col justify-center sm:items-end"
            >
              <span className="font-mono text-[0.74rem] tracking-[0.06em] text-content-subtle">
                Sonraki →
              </span>
              <span className="font-semibold transition-colors duration-fast ease-smooth group-hover:text-accent-fg group-active:text-accent-fg">
                {next.title}
              </span>
            </TransitionLink>
          )}
        </nav>
      </Section>
    </>
  );
}
