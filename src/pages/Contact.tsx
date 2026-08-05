import { CONTACT_EMAIL } from "../data/content";
import {
  Card,
  PRESS,
  PRESS_LINK,
  PageHead,
  Section,
} from "../components/site/bits";

/**
 * /iletisim — tek eylem: demo talebi.
 *
 * Form YOK ve bu bilinçli: arkasında sunucu olmayan bir form, gönderdiğini
 * sanan kullanıcı üretir. Statik bir site için dürüst olan doğrudan e-postadır.
 */

const KONULAR = [
  "Kaç şubeniz var, kaç marka yönetiyorsunuz",
  "Bugün müşteri geri bildirimini nasıl topluyorsunuz",
  "Hangi POS ve çağrı merkezi altyapısını kullanıyorsunuz",
];

export function Contact() {
  const konu = encodeURIComponent("3CP demo talebi");
  const govde = encodeURIComponent(
    "Merhaba,\n\n" +
      "Zincirimiz için 3CP demosu görmek istiyoruz.\n\n" +
      "Şube sayısı: \n" +
      "Marka sayısı: \n" +
      "Kullandığımız POS: \n" +
      "Geri bildirimi bugün nasıl topluyoruz: \n\n" +
      "Teşekkürler.",
  );

  return (
    <>
      <PageHead
        eyebrow="İletişim"
        title="Demo talep edin"
        lede="Kendi şube listenizle kurulmuş bir demo hazırlıyoruz. Yarım saat sürüyor, sonunda panel sizde kalıyor."
      />

      <Section className="!pt-4">
        <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
          <Card className="p-8">
            <p className="font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle">
              Doğrudan yazın
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${konu}&body=${govde}`}
              className={`mt-4 inline-flex min-h-[48px] items-center rounded-[10px] bg-accent px-6 font-semibold text-on-accent motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 ${PRESS}`}
            >
              Demo talebi gönder
            </a>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-content-secondary">
              Bağlantı e-posta uygulamanızı hazır bir taslakla açar. Dilerseniz
              doğrudan{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={`font-mono text-[0.9rem] underline decoration-edge-default underline-offset-4 hover:decoration-content-primary ${PRESS_LINK}`}
              >
                {CONTACT_EMAIL}
              </a>{" "}
              adresine de yazabilirsiniz.
            </p>
            <p className="mt-6 border-t border-edge-subtle pt-4 text-[0.9rem] leading-relaxed text-content-subtle">
              Burada form yok. Arkasında sunucu olmayan bir form, gönderdiğini
              sanan kullanıcı üretir — o yüzden koymadık.
            </p>
          </Card>

          <Card className="p-8">
            <p className="font-mono text-[0.78rem] tracking-[0.06em] text-content-subtle">
              Konuşmayı hızlandıran üç şey
            </p>
            <ul className="mt-4 space-y-4">
              {KONULAR.map((k) => (
                <li key={k} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.72em] h-[2px] w-3.5 shrink-0 rounded-full bg-brand"
                  />
                  <span className="text-[1rem] leading-relaxed text-content-secondary">
                    {k}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[0.95rem] leading-relaxed text-content-secondary">
              Bunları bilirsek demoyu sizin gerçek yapınıza göre kurar, jenerik
              bir gezinti yerine kendi şubelerinizi gösteririz.
            </p>
          </Card>
        </div>
      </Section>
    </>
  );
}
