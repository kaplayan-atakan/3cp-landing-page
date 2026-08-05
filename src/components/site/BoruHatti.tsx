import { ArrowDown, ArrowUp } from "lucide-react";
import { asset } from "../../asset";
import {
  STEPS,
  STEP_ANALYSIS,
  STEP_DASHBOARD,
  type Step,
} from "../../data/content";
import { Akis, Card, DemoBadge, SectionTitle } from "./bits";

/**
 * Boru hattı — üç adımlık anlatı, scroll ile çözülen ışın.
 *
 * ADADAN PORT EDİLDİ (`marketing/HowItWorks.tsx`, 333 satır) ve üç yerde
 * BİLEREK sadeleşti:
 *
 * 1. Işın artık `useScroll` + `ResizeObserver` + ölçülmüş geometri değil, tek
 *    bir CSS kuralı (`.isin`, index.css). Kütüphane bundle'a +41.17 kB gzip
 *    ekliyordu (ölçüldü) ve yaptığı iş `animation-timeline`ın tanımı.
 *
 * 2. Kartların parallax'ı KALDIRILDI. Ada iki mockup'ı zıt yönlerde
 *    kaydırıyordu; ikisi de metin katmanı taşıyor ve `3cp-motion-language` §5
 *    metin katmanının parallax yapmasını yasaklıyor. Derinlik hissi giriş
 *    kademelemesinden geliyor.
 *
 * 3. Duygu çubuğunun açılışı `clip-path` yerine `scaleX`. §1 yalnız `transform`
 *    ve `opacity`e izin veriyor; `clip-path` her karede yeniden boyama demek.
 *    Görsel sonuç aynı, maliyet değil.
 *
 * Sayaç animasyonu (`number-ticker`) hiç taşınmadı: uydurma bir yay taşıyordu
 * (ζ≈3, yani kritik sönümün üç katı — fizikte "yay" demek değil) ve scroll'a
 * bağlı bir sayaç JS ister. Sayılar sabit ve tabular; okunaklılık kaybı yok.
 */

/** Kategori çipi tonları. */
const KATEGORI_TONU: Record<"success" | "danger", string> = {
  success: "bg-success text-success-fg",
  danger: "bg-danger text-danger-fg",
};

/** Ticket durum çipi tonları. */
const DURUM_TONU: Record<"neutral" | "information" | "danger", string> = {
  neutral: "bg-surface-sunken text-content-secondary",
  information: "bg-brand-subtle text-on-brand",
  danger: "bg-danger text-danger-fg",
};

const ONCELIK_TONU: Record<string, string> = {
  "Yüksek Öncelik": "bg-danger text-danger-fg",
  "Orta Öncelik": "bg-warning text-warning-fg",
};

/** Adım 02 — yapay zeka analizi paneli. Tohumlanmış örnek veri. */
function AnalizPaneli() {
  const {
    feedback,
    categories,
    sentimentScore,
    sentimentMax,
    positivePct,
    criticalPct,
    confidence,
  } = STEP_ANALYSIS;

  return (
    <Card className="w-full p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-content-secondary">
          3CP · Yapay Zeka Analizi
        </span>
        <DemoBadge label="Örnek veri" zemin="acik" />
      </div>

      <h4 className="text-xs font-semibold uppercase tracking-wide text-content-secondary">
        Gelen geri bildirim
      </h4>
      <p className="mt-2 rounded-lg border border-edge-subtle bg-surface-sunken p-4 text-sm leading-relaxed">
        “{feedback}”
      </p>

      <h4 className="mt-6 text-xs font-semibold uppercase tracking-wide text-content-secondary">
        Yapay zeka analizi
      </h4>

      <div className="mt-3 divide-y divide-edge-subtle rounded-lg border border-edge-subtle">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4">
          <span className="text-sm text-content-secondary">Kategori</span>
          <div className="flex flex-wrap gap-2">
            {categories.map((k) => (
              <span
                key={k.label}
                className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-bold ${KATEGORI_TONU[k.tone]}`}
              >
                {k.label}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-content-secondary">Duygu skoru</span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {sentimentScore} / {sentimentMax}
            </span>
          </div>

          {/*
            Segmentler gerçek genişliklerini korur; çubuğun tamamı soldan
            `scaleX` ile açılır. `transform-origin: left` olmasa çubuk
            ortadan büyürdü. Desteklenmeyen tarayıcıda ve reduced-motion'da
            dolu hâlde durur — dinlenme hâli DAİMA görünür.
          */}
          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-sunken"
            aria-hidden="true"
          >
            <div className="cubuk flex h-full w-full">
              <span
                className="h-full bg-success-fg"
                style={{ width: `${positivePct}%` }}
              />
              <span
                className="h-full bg-danger-fg"
                style={{ width: `${criticalPct}%` }}
              />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-content-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full bg-success-fg"
                aria-hidden="true"
              />
              %{positivePct} pozitif
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full bg-danger-fg"
                aria-hidden="true"
              />
              %{criticalPct} kritik
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-4">
          <span className="text-sm text-content-secondary">Güven oranı</span>
          <span className="font-mono text-sm font-bold tabular-nums">
            {confidence}
          </span>
        </div>
      </div>
    </Card>
  );
}

/** Adım 03 — bölge yöneticisi paneli. Tohumlanmış örnek veri. */
function PanelMockup() {
  const { nps, tickets, alerts } = STEP_DASHBOARD;

  return (
    <Card className="w-full p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-content-secondary">
          3CP · Bölge yöneticisi paneli
        </span>
        <DemoBadge label="Örnek veri" zemin="acik" />
      </div>

      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-content-secondary">
          Şube NPS performansı
        </h4>
        <span className="font-mono text-[11px] text-content-subtle">
          Son 30 gün
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {nps.map((satir, i) => {
          const artiyor = satir.delta.startsWith("+");
          return (
            <li key={satir.branch}>
              <Akis sira={i}>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-edge-subtle px-3 py-2.5">
                  <span className="truncate text-sm font-medium">
                    {satir.branch}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {satir.score}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums ${
                        artiyor ? "text-success-fg" : "text-danger-fg"
                      }`}
                    >
                      {artiyor ? (
                        <ArrowUp size={12} aria-hidden="true" />
                      ) : (
                        <ArrowDown size={12} aria-hidden="true" />
                      )}
                      {satir.delta}
                    </span>
                  </div>
                </div>
              </Akis>
            </li>
          );
        })}
      </ul>

      <h4 className="mt-6 text-xs font-semibold uppercase tracking-wide text-content-secondary">
        Otomatik oluşan ticket&rsquo;lar
      </h4>
      <ul className="mt-3 space-y-2">
        {tickets.map((t, i) => (
          <li key={t.id}>
            <Akis sira={i}>
              <div className="rounded-lg border border-edge-subtle px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {t.id}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-bold ${DURUM_TONU[t.tone]}`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-content-secondary">
                  {t.branch} · {t.category}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-content-subtle">
                  {t.time}
                </p>
              </div>
            </Akis>
          </li>
        ))}
      </ul>

      <h4 className="mt-6 text-xs font-semibold uppercase tracking-wide text-content-secondary">
        Kritik uyarılar
      </h4>
      <ul className="mt-3 space-y-2">
        {alerts.map((u, i) => (
          <li key={u.title}>
            <Akis sira={i}>
              <div className="rounded-lg border border-edge-subtle p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{u.title}</p>
                    <p className="mt-0.5 truncate text-xs text-content-secondary">
                      {u.branch}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 font-mono text-xs font-bold ${ONCELIK_TONU[u.priority] ?? "bg-surface-sunken text-content-secondary"}`}
                  >
                    {u.priority}
                  </span>
                </div>
              </div>
            </Akis>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function AdimGovdesi({ adim, gorselOnce }: { adim: Step; gorselOnce: boolean }) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <div className={gorselOnce ? "lg:order-1" : "lg:order-2"}>
        {adim.mockup === "analysis" ? (
          <AnalizPaneli />
        ) : adim.mockup === "dashboard" ? (
          <PanelMockup />
        ) : (
          adim.image && (
            <img
              src={asset(adim.image)}
              alt={adim.imageAlt ?? ""}
              loading="lazy"
              className={
                adim.portrait
                  ? "mx-auto max-h-[560px] w-auto rounded-[2rem] shadow-overlay"
                  : "w-full rounded-2xl border border-edge-subtle shadow-overlay"
              }
            />
          )
        )}
      </div>

      <div className={gorselOnce ? "lg:order-2" : "lg:order-1"}>
        <span className="font-mono text-sm tracking-[0.08em] text-content-subtle">
          {adim.number}
        </span>
        <h3 className="mt-3 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] font-semibold leading-[1.15] tracking-[-0.012em] [font-variation-settings:'wdth'_110,'wght'_600]">
          {adim.title}
        </h3>
        <p className="mt-3 max-w-[52ch] leading-[1.6] text-content-secondary">
          {adim.description}
        </p>
      </div>
    </div>
  );
}

/** Üç adımlık boru hattı bölümü. */
export function BoruHatti() {
  return (
    <>
      <SectionTitle id="boru-hatti">Zincir üç adımda</SectionTitle>

      <div className="relative">
        {/*
          Işın: adımların solunda duran dikey çizgi, scroll ilerledikçe
          yukarıdan aşağı büyür. Yalnız geniş ekranda — dar ekranda adımlar zaten
          tek sütun ve çizginin taşıyacağı bir ilişki yok.

          `aria-hidden`: bu bir süs değil ama anlamı metinde zaten var (01/02/03).
          Ekran okuyucuya ikinci bir sıralama sinyali vermek gürültü olurdu.
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[7px] top-2 hidden h-[calc(100%-1rem)] w-[2px] rounded-full bg-brand-subtle lg:block"
        >
          <div className="isin h-full w-full rounded-full bg-brand" />
        </div>

        <ol className="flex flex-col gap-16 lg:gap-24 lg:pl-12">
          {STEPS.map((adim, i) => (
            <li key={adim.number} className="relative">
              {/* Adımın işaretçisi — ışının üzerinde duran nokta. */}
              <span
                aria-hidden="true"
                className="absolute -left-12 top-1 hidden h-4 w-4 rounded-full border-2 border-brand bg-surface-page lg:block"
              />
              <Akis>
                <AdimGovdesi adim={adim} gorselOnce={i % 2 === 0} />
              </Akis>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
