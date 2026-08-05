import { ShieldCheck } from "lucide-react";
import { asset } from "../asset";
import {
  AUDIT_LOG_LINES,
  SECURITY_PILLARS,
  type AuditLine,
} from "../data/content";
import {
  Akis,
  Card,
  DemoBadge,
  PRESS_LINK,
  PageHead,
  Section,
  SectionTitle,
} from "../components/site/bits";

/**
 * Olay adı çipi. Koyu kayıt paneline göre ayarlandı, bu yüzden açık zemindeki
 * rozet sözlüğünü yeniden kullanamaz: oradaki renkler krem üstünde ölçülmüş.
 */
const OLAY_TONU: Record<AuditLine["tone"], string> = {
  neutral: "text-white/70 ring-white/20",
  warning: "text-warning-fg ring-warning-fg/40",
  danger: "bg-danger-fg/60 text-white ring-white/40",
};

function DenetimSatiri({ satir, sira }: { satir: AuditLine; sira: number }) {
  return (
    <Akis sira={sira}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-white/[0.03] px-4 py-3 font-mono text-xs">
        {/* /60 zaman damgasını navy panelde 6:1'de tutar; /40 3.5:1'e düşerdi. */}
        <span className="text-white/60">{satir.time}</span>
        <span
          className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${OLAY_TONU[satir.tone]}`}
        >
          {satir.event}
        </span>
        <span className="text-white/60">{satir.detail}</span>
      </div>
    </Akis>
  );
}

/**
 * /guvenlik — veri güvenliği ve KVKK.
 *
 * NEDEN AYRI SAYFA: ana sayfa "Güven görünür durur" diyor ama sitede tek satır
 * karşılığı yoktu (ölçüldü: /hakkinda'da sıfır güvenlik/KVKK geçişi). Çok
 * şubeli bir zincir için bu bir yan başlık değil, satın alma kriteri — misafir
 * telefonu ve şikâyet metni taşıyan bir sistemden söz ediyoruz.
 *
 * BURADAKİ HER İDDİA ÜRÜNDE DOĞRULANDI (ana repo `C:\aaa\3cp`):
 *   - "veritabanı katmanında izolasyon" → PostgreSQL RLS + `SET LOCAL`'li
 *     tenant transaction'ı; manuel `tenant_id` filtresi yasak, tenant
 *     transaction'ı dışında okuma/yazmayı kesen fail-closed guard var, ve
 *     cross-tenant bağlamayı kesmek için composite FK (ADR-0003/0004).
 *   - maskeleme → IAM ve Survey tarafında,
 *   - onay kaydı → İYS senkronu,
 *   - denetim izi → ayrı kayıt yüzeyi.
 * Elimizde OLMAYAN hiçbir belge (ISO 27001, SOC 2) ve hiçbir uptime rakamı
 * burada geçmez.
 */
export function Security() {
  return (
    <>
      <PageHead
        eyebrow="Güvenlik"
        title="Veri güvenliği ve KVKK, sonradan değil — baştan"
        lede="Misafir telefonu, şikâyet metni, anket yanıtı. 3CP'nin taşıdığı veri kişisel veridir ve mimari buna göre kuruldu: izolasyon uygulamada değil, veritabanının kendisinde."
      />

      <Section labelledBy="sutunlar">
        <SectionTitle id="sutunlar">Dört sütun</SectionTitle>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECURITY_PILLARS.map((sutun, i) => {
            const Ikon = sutun.icon;
            return (
              <li key={sutun.title}>
                <Akis sira={i} className="h-full">
                  <Card className="flex h-full flex-col p-6">
                    <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-subtle text-on-brand">
                      <Ikon size={20} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-base font-semibold tracking-[-0.008em] [font-variation-settings:'wdth'_110,'wght'_600]">
                      {sutun.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-content-secondary">
                      {sutun.description}
                    </p>
                  </Card>
                </Akis>
              </li>
            );
          })}
        </ul>

        {/* Uyum satırı. YALNIZ KVKK — sahip olmadığımız hiçbir sertifika yok. */}
        <Akis>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-edge-subtle bg-surface-raised px-4 py-2 text-sm font-medium">
              <ShieldCheck
                size={16}
                className="text-content-primary"
                aria-hidden="true"
              />
              KVKK uyumlu
            </span>
            <a
              href={asset("belgeler/kvkk-gizlilik.pdf")}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-sm text-content-secondary underline decoration-edge-subtle underline-offset-4 hover:text-content-primary hover:decoration-content-secondary ${PRESS_LINK}`}
            >
              Aydınlatma metnini görüntüle
            </a>
          </div>
        </Akis>
      </Section>

      <Section labelledBy="denetim">
        <SectionTitle id="denetim">Her erişim kayıt altında</SectionTitle>

        <Akis>
          {/*
            Sabit koyu panel — tema inversiyonundan muaf. İçindeki white-alpha
            tonları bu sabit navy üstünde ölçüldüğü için doğru kalır.

            Panelde bilerek `aria-live` ya da `role="log"` YOK: burası canlı bir
            bölge değil, tohumlanmış bir örnek. Değiştirilemez denetim kaydı
            satan bir sayfada canlıymış gibi davranmak, sayfanın kendi
            iddiasını çürütürdü.
          */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-surface-dark p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold text-white [font-variation-settings:'wdth'_110,'wght'_600]">
                  Kim, ne zaman, hangi alanı gördü ya da değiştirdi
                </h3>
                <p className="mt-1 text-sm text-white/60">
                  Maskelenmiş bir alanı açmak da bir olaydır ve kaydedilir.
                </p>
              </div>
              <DemoBadge label="Örnek görünüm" />
            </div>

            <div className="flex flex-col gap-2">
              {AUDIT_LOG_LINES.map((satir, i) => (
                <DenetimSatiri
                  key={`${satir.time}-${satir.event}`}
                  satir={satir}
                  sira={i}
                />
              ))}
            </div>
          </div>
        </Akis>
      </Section>
    </>
  );
}
