import { Link } from "react-router-dom";
import {
  Card,
  Mark,
  PRESS,
  PageHead,
  Section,
  SectionTitle,
} from "../components/site/bits";

/** /hakkinda — özet, hap ve nereye gittiğimiz. */
export function About() {
  return (
    <>
      <PageHead
        eyebrow="Hakkında"
        title={
          <>
            Bir panel değil, müşteri katmanının <Mark>tamamı</Mark>
          </>
        }
        lede="3CP, çok şubeli restoran zincirlerinin müşteriyle temas ettiği her noktayı tek çekirdeğe bağlar. Anket ve QR menüden çağrı merkezine, şikayetten sadakat puanına kadar."
      />

      <Section labelledBy="neden">
        <SectionTitle id="neden">Neden var</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <p className="text-[1.02rem] leading-relaxed text-content-secondary">
              Bir zincir büyüdükçe müşteri sesi{" "}
              <strong className="font-semibold text-content-primary">
                çoğalmaz, dağılır.
              </strong>{" "}
              Elli şube elli ayrı kanal üretir; genel müdürlük ayın sonunda bir
              tablo görür ve o tablo hazırlandığında sorun çoktan iki hafta
              yaşlanmıştır.
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-[1.02rem] leading-relaxed text-content-secondary">
              Piyasadaki araçlar tek tek iyi: anket aracı ayrı, şikayet aracı
              ayrı, sadakat POS'un içinde. Hiçbiri diğerinin ne bildiğini
              bilmez. 3CP'nin iddiası araç değil,{" "}
              <strong className="font-semibold text-content-primary">
                ortak çekirdek.
              </strong>
            </p>
          </Card>
        </div>
      </Section>

      <Section labelledBy="hap">
        <SectionTitle id="hap">Hap özet</SectionTitle>
        <Card className="p-8 sm:p-10">
          <p className="max-w-[58ch] font-display text-[clamp(1.3rem,2.4vw,1.9rem)] font-semibold leading-[1.25] tracking-[-0.014em] [font-variation-settings:'wdth'_108,'wght'_600]">
            Her kanaldan gelen müşteri sesi, tek sakin panelde güvenle aksiyona
            döner.
          </p>
          <p className="mt-6 max-w-[64ch] leading-relaxed text-content-secondary">
            Üç kelimeyle:{" "}
            <strong className="font-semibold text-content-primary">
              topla, anla, harekete geçir.
            </strong>{" "}
            Toplama tarafı karekod ve platform dinlemesi; anlama tarafı
            sınıflandırma ve insan düzeltmesi; harekete geçirme tarafı şikayet,
            kampanya ve sadakat.
          </p>
        </Card>
      </Section>

      <Section labelledBy="nereye">
        <SectionTitle id="nereye">Nereye gidiyor</SectionTitle>
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Bugün",
              b: "Operasyon hattı ve ürün kataloğu hattı geliştirme tarafında kapandı. İlk müşteriyi canlıya alma aşamasındayız.",
            },
            {
              n: "02",
              t: "Yakında",
              b: "Bir zincir tüm şubelerinin müşteri sesini tek panelden yönetir hâle gelir. Katalog ERP'ye bağlanır, menü fiyatları merkezden akar.",
            },
            {
              n: "03",
              t: "Sonrası",
              b: "Sadakat motoru hazır duruyor. Bağımsız mobil uygulama bir sonraki ürün projesi olarak başlar — 3CP onun arka yüzü olarak zaten kurulu.",
            },
          ].map((s) => (
            <li key={s.n}>
              <Card className="h-full p-6">
                <p className="font-display text-[2.2rem] font-bold leading-none tracking-[-0.03em] text-content-secondary [font-variation-settings:'wdth'_118,'wght'_700]">
                  {s.n}
                </p>
                <h3 className="mt-4 font-display text-[1.15rem] font-semibold tracking-[-0.012em] [font-variation-settings:'wdth'_108,'wght'_600]">
                  {s.t}
                </h3>
                <p className="mt-2 text-[0.96rem] leading-relaxed text-content-secondary">
                  {s.b}
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[64ch] text-[0.95rem] leading-relaxed text-content-subtle">
          Bu sayfada müşteri sayısı, tasarruf oranı veya büyüme yüzdesi
          bulamazsınız. İlk müşteri henüz canlıda değil; olmayan bir rakamı
          yazmıyoruz.
        </p>
      </Section>

      <Section className="!pt-4">
        <Card className="flex flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <p className="max-w-[42ch] font-display text-[clamp(1.2rem,2vw,1.6rem)] font-semibold leading-tight tracking-[-0.014em] [font-variation-settings:'wdth'_108,'wght'_600]">
            Zincirin nasıl görüneceğini kendi verinizle konuşalım.
          </p>
          <Link
            to="/iletisim"
            className={`inline-flex min-h-[48px] shrink-0 items-center rounded-[10px] bg-accent px-6 font-semibold text-on-accent motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 ${PRESS}`}
          >
            Demo talep et
          </Link>
        </Card>
      </Section>
    </>
  );
}
