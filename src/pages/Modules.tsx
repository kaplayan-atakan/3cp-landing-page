import { MODULES } from "../data/modules";
import {
  FazBadge,
  PRESS_CARD,
  PageHead,
  Section,
} from "../components/site/bits";
import { TransitionLink } from "../components/site/TransitionLink";

/** /moduller — 13 modülün dizini. Her kart kendi sayfasına gider. */
export function Modules() {
  return (
    <>
      <PageHead
        eyebrow="Modüller"
        title="On üç modül, tek çekirdek"
        lede="Her modül kendi başına bir faz olarak tasarlandı ve kapatıldı. Sıralama gelişigüzel değil: her biri kendinden öncekinin üstüne biniyor — kimlik olmadan kişi kartı, kişi kartı olmadan kampanya olmaz."
      />

      <Section>
        <ul className="grid gap-4 md:grid-cols-2">
          {MODULES.map((m) => (
            <li key={m.slug}>
              <TransitionLink
                to={`/moduller/${m.slug}`}
                sharedName
                className={`group flex h-full flex-col rounded-[14px] border border-edge-subtle bg-surface-default p-6 shadow-raised ${PRESS_CARD}`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <FazBadge faz={m.faz} />
                  <span className="font-mono text-[0.72rem] tracking-[0.06em] text-content-subtle">
                    {m.screens.length} ekran
                  </span>
                </div>

                {/* Paylaşılan öğe: tık anında `modul-basligi` adını BU başlık
                    alır ve hedef sayfanın h1'ine morph eder (apple-design §7). */}
                <h2
                  data-vt-target
                  className="font-display text-[1.35rem] font-semibold leading-tight tracking-[-0.014em] [font-variation-settings:'wdth'_110,'wght'_600]"
                >
                  {m.title}
                </h2>

                <p className="mt-2 text-[1rem] leading-snug text-content-primary">
                  {m.tagline}
                </p>

                <p className="mt-3 text-[0.94rem] leading-relaxed text-content-secondary">
                  {m.problem}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-[0.92rem] font-semibold">
                  Modülü incele
                  <span
                    aria-hidden="true"
                    // Ok, gideceği yönü işaret eder (apple-design §8). 300ms bir
                    // mikro etkileşim için bandın (150-250ms) dışındaydı.
                    className="transition-transform duration-fast ease-smooth group-hover:translate-x-1 group-active:translate-x-1.5"
                  >
                    →
                  </span>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
