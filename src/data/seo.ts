import { MODULES, getModule } from './modules';

/**
 * Sayfa başına arama motoru ve paylaşım verisi.
 *
 * NEDEN VAR: site 18 rota üretiyordu ama `index.html`'deki tek `<title>` ve tek
 * açıklama hepsinde aynı kalıyordu. Arama sonucunda on üç modül sayfası
 * birbirinden ayırt edilemiyor, paylaşılan her bağlantı aynı kartı gösteriyordu.
 *
 * Metinler UYDURULMAZ: başlıklar ve açıklamalar sayfaların kendi `PageHead`
 * içeriğinden ve `modules.ts`'ten türetilir. Burada geçmeyen bir iddia (müşteri
 * sayısı, tasarruf oranı) buraya da yazılmaz — ürünün henüz canlı müşterisi yok.
 */
export const SITE_URL = 'https://hi.3cp.app';
export const SITE_NAME = '3CP';

export interface PageMeta {
  /** <title> — marka soneki `withSuffix` ile eklenir. */
  title: string;
  description: string;
  /** Sitemap önceliği; yalnız göreli sıralama için. */
  priority: number;
}

const SUFFIX = ' — 3CP';

/** Ana sayfa kendi başlığını taşır; diğerleri marka sonekini alır. */
function withSuffix(title: string, isHome: boolean): string {
  return isHome ? title : title + SUFFIX;
}

const SABIT_SAYFALAR: Record<string, PageMeta> = {
  '/': {
    title: '3CP — Restoran zincirleri için merkezi müşteri kontrol paneli',
    description:
      '3CP, çok şubeli restoran zincirlerinin müşteri sesini tek panelde toplar: anket ve QR menü, şikayet, çağrı merkezi, kampanya ve sadakat. On üç modül, tek çekirdek.',
    priority: 1.0,
  },
  '/hakkinda': {
    title: 'Hakkında',
    description:
      '3CP bir panel değil, müşteri katmanının tamamı. Ne olduğu, hangi sorunu bitirdiği ve nereye gittiği.',
    priority: 0.8,
  },
  '/moduller': {
    title: 'On üç modül, tek çekirdek',
    description:
      'Her modül kendi başına bir faz olarak tasarlandı ve kapatıldı. Sıralama gelişigüzel değil: kimlik olmadan kişi kartı, kişi kartı olmadan kampanya olmaz.',
    priority: 0.9,
  },
  '/sunum': {
    title: 'Bir yanıtın panele düşene kadarki yolu',
    description:
      'Misafir yazar, sistem sınıflar, operatörün önüne iş olarak düşer. Zinciri örnekler üzerinden adım adım çalıştırın.',
    priority: 0.8,
  },
  '/guvenlik': {
    title: 'Veri güvenliği ve KVKK',
    description:
      'Kiracı izolasyonu veritabanı katmanında, hassas alanlar yetkiye göre maskeli, her erişim kayıt altında. KVKK uyumu sonradan eklenmedi.',
    priority: 0.8,
  },
  '/sss': {
    title: 'Sık sorulanlar',
    description:
      'Demo görüşmelerinde en çok gelen sorular: kurulum, entegrasyon, yapay zeka sağlayıcıları, veri sahipliği.',
    priority: 0.6,
  },
  '/iletisim': {
    title: 'Demo talep edin',
    description:
      'Kendi şube listenizle kurulmuş bir demo hazırlıyoruz. Yarım saat sürüyor, sonunda panel sizde kalıyor.',
    priority: 0.7,
  },
};

/** 404 sayfası — indekslenmemeli. */
export const NOT_FOUND_META: PageMeta = {
  title: 'Bu adreste bir sayfa yok',
  description: 'Aradığınız sayfa bulunamadı.',
  priority: 0,
};

/**
 * Bir yolun meta verisi. Modül sayfaları `modules.ts`'ten türetilir:
 * açıklama olarak `tagline` kullanılır, o yetmezse `problem`'in ilk cümlesi.
 */
export function metaFor(path: string): PageMeta {
  const sabit = SABIT_SAYFALAR[path];
  if (sabit) return { ...sabit, title: withSuffix(sabit.title, path === '/') };

  const slug = path.startsWith('/moduller/') ? path.slice('/moduller/'.length) : null;
  const modul = slug ? getModule(slug) : undefined;
  if (modul) {
    return {
      title: withSuffix(`${modul.title} · Modül`, false),
      description: modul.tagline,
      priority: 0.6,
    };
  }

  return { ...NOT_FOUND_META, title: withSuffix(NOT_FOUND_META.title, false) };
}

/**
 * Prerender edilecek ve sitemap'e girecek yolların tamamı.
 * 404 burada YOK — kasıtlı; indekslenmemesi gereken tek sayfa o.
 */
export function allPaths(): string[] {
  return [...Object.keys(SABIT_SAYFALAR), ...MODULES.map((m) => `/moduller/${m.slug}`)];
}
