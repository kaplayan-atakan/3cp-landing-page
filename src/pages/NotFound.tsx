import { PRESS_CARD, PageHead, Section } from "../components/site/bits";
import { TransitionLink } from "../components/site/TransitionLink";

/** Sitenin gezinilebilir omurgası — 404'ten çıkış kapıları. */
const KAPILAR = [
  { yol: "/", ad: "Ana sayfa", not: "Tek tez, üç vaat" },
  { yol: "/moduller", ad: "Modüller", not: "On üç modülün dizini" },
  { yol: "/sunum", ad: "Sunum", not: "Bir yanıtın panele düşene kadarki yolu" },
  { yol: "/hakkinda", ad: "Hakkında", not: "3CP ne, nereye gidiyor" },
  { yol: "/iletisim", ad: "İletişim", not: "Demo talebi" },
] as const;

/**
 * Bilinmeyen adres sayfası.
 *
 * Eskiden bu rota `<Navigate to="/" replace />` idi — her uydurma adres sessizce
 * ana sayfaya düşüyordu. İki sorunu vardı: (1) ziyaretçi yanlış adrese
 * gittiğini hiç öğrenmiyordu, (2) sunucu her adrese 200 döndüğü için arama
 * motoru sonsuz sayıda "geçerli" URL görebiliyordu (soft-404). Artık hem bu
 * sayfa görünüyor hem de Caddy gerçek 404 durum kodu döndürüyor.
 */
export function NotFound() {
  return (
    <>
      <PageHead
        eyebrow="404"
        title="Bu adreste bir sayfa yok"
        lede="Bağlantı eski olabilir ya da adres yanlış yazılmış olabilir. Aradığınız muhtemelen aşağıdakilerden biri."
      />

      <Section>
        <ul className="grid gap-3 sm:grid-cols-2">
          {KAPILAR.map((k) => (
            <li key={k.yol}>
              <TransitionLink
                to={k.yol}
                className={`flex h-full flex-col rounded-[14px] border border-edge-subtle bg-surface-default p-5 shadow-raised ${PRESS_CARD}`}
              >
                <span className="font-display text-[1.05rem] font-semibold tracking-[-0.01em] [font-variation-settings:'wdth'_110,'wght'_600]">
                  {k.ad}
                </span>
                <span className="mt-1 text-sm text-content-subtle">
                  {k.not}
                </span>
                <span className="mt-3 font-mono text-[0.72rem] tracking-[0.06em] text-content-subtle">
                  {k.yol}
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
