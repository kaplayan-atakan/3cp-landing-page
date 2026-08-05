# 3CP Landing Page

3CP (Merkezi Müşteri Kontrol Paneli) için kurumsal restoran zincirlerine yönelik
tek sayfalık tanıtım ve demo sitesi. Ana ürün ayrı bir repo'dadır (`C:\aaa\3cp`).

## Stack

| Katman | Sürüm / araç |
| :-- | :-- |
| Build | Vite 5.4 · TypeScript 5.6 · **Next.js yok** |
| UI | React 18.3 · Tailwind CSS **3.4** (v4 değil) |
| Motion | **Kütüphane YOK** — hareket CSS ile: `animation-timeline: view()` + `.akis`/`.isin` (`src/index.css`). `motion` paketi bağımlılıkta duruyor ama hiçbir canlı dosya import etmiyor |
| İkon | `lucide-react` |
| Font | `@fontsource-variable/` — **Archivo** (display, `wdth` ekseni) · Inter · JetBrains Mono (self-host) |
| Magic UI | **Kaldırıldı** — vendor'lanmış üç bileşen `archive/components/magicui/` altında |
| shadcn/ui | **Kurulu değil** (`components.json` yok). MCP'si yalnız referans amaçlı. |

## Tasarım işi yaparken

Arayüz, bölüm, bileşen veya prototip üretilen her görevde şu skill'ler **bağlayıcıdır**:

- **`3cp-brand-system`** — 4 renklik palet, doğrulanmış kontrast tablosu, tipografi,
  Türkçe ses tonu. Renk/font/spacing içeren her görevde.
- **`3cp-motion-language`** — izinli özellikler, süre bantları, easing, reduced-motion.
  Animasyon/geçiş içeren her görevde.
- **`3cp-prototype-standard`** — tek dosya prototip teslimatının tanımı.
- **`3cp-visual-verify`** — "bitti" demeden önce zorunlu görsel doğrulama.

Ek olarak: `frontend-design` (jenerik AI estetiğinden kaçınma) ve
`web-design-guidelines` (Vercel — kod düzeyinde a11y denetimi).

MCP sunucuları `.mcp.json` içinde: `shadcn`, `magicui`, `chrome-devtools`,
`chrome-reduced-motion`. Sonuncusu `--force-prefers-reduced-motion` bayrağıyla açılır
ve reduced-motion testinin tek deterministik yoludur.

## Repo'ya özgü tuzaklar

### Türkçe: `latin-ext` zorunlu
`ş ğ ı İ` karakterleri `latin` alt kümesinde **değil**, `latin-ext` içindedir
(`ç ö ü` `latin`'dedir). `latin-ext` taşımayan font Türkçe metinde **sessizce** yedeğe
düşer ve başlık içinde iki font karışır. Yeni font eklerken
`node_modules/@fontsource-variable/<font>/files/` altında `*-latin-ext-*.woff2`
olduğunu gözünle doğrula.

### Token mimarisi — bileşenlerde ham hex yok
Renkler `src/styles/tokens.css` içinde 4 katmanlıdır (primitives → semantic →
component → theme) ve `tailwind.config.js` bunları
`rgb(var(--token) / <alpha-value>)` ile bağlar. Değerler **`R G B` kanal üçlüsü**
olarak saklanır, hex olarak değil — yoksa `bg-x/90` gibi opaklık modifier'ları çalışmaz.
Yeni palet geçişi yalnız **Katman 1 primitives**'i değiştirir; semantic/component
isimleri ve bileşen kodu korunur.

### Reduced motion iki ayrı mekanizma
`src/index.css` içindeki global blok yalnız **CSS** animasyon/transition'ları
etkisizleştirir. `motion/react` animasyonlarına dokunmaz — onlar için
`usePrefersReducedMotion()` (`src/hooks.ts`) kullanılır. Ayrıntı:
`3cp-motion-language` §6.

### Dark tema kapsam dışı
Repo'da devralınan tam bir dark tema var (`:root[data-theme='dark']`, navy skalası).
Yeni palet **yalnız light** için tanımlıdır. Dark karşılık **türetme** — renk kararı
alınmadan dark tema işi yapılmaz.

### İçerik ve sayılar tek kaynaktan
Pazarlama metni `src/data/content.ts`, modül belgeleri `src/data/modules.ts`.
Ürünün geliştirmesi ilerlemiş durumda (13 modül kapalı), ama **henüz canlı müşteri
yok**: traction metriği (müşteri sayısı, tasarruf oranı, memnuniyet artışı)
**yoktur ve uydurulamaz**. Orada olmayan bir sayıyı yazma.

### Deploy — `main`'e merge, gerisi otomatik
Ayrıntı: [`docs/deploy.md`](docs/deploy.md).

- **Canlı:** `hi.3cp.app` → VPS `37.140.242.184`. Ana proje aynı sunucuda Docker
  Compose + Caddy (otomatik Let's Encrypt) ile `/opt/3cp` altında çalışır;
  `api/panel/survey/menu` subdomain'leri oradadır. Landing statiktir —
  `/opt/3cp-landing`'ten `file_server` ile servis edilir, container yok.
- `main`'e merge → `.github/workflows/deploy.yml` derler, üç geçişli rsync ile
  sunucuya atar, canlı bundle hash'ini karşılaştırarak doğrular.
- **Dakika endişesi bu repo için geçersiz:** repo public, public repolarda
  GitHub-hosted runner ücretsiz ve sınırsız. Sayacı yoran ana/panel *private*
  olduğu için tüketiyor. Bu yüzden sunucuya self-hosted runner **kurulmadı**.
- Sunucudaki tek ayak izi: sudo'suz `deploy` kullanıcısı ve zorunlu komutu
  `rrsync -wo /opt/3cp-landing` olan bir anahtar. Kurulumu
  `scripts/setup-deploy-user.sh`.
- **Tuzak:** `vite.config.ts` içinde `base` **`'/'` olmalıdır**. GitHub Pages
  dönemindeki `'/3cp-landing-page/'` değerine geri dönülürse kök alan adında tüm
  asset'ler 404 döner.
- **Tuzak:** teslimat `mv` ile dizin takası yapmaz, yapmamalı. Caddy dizini bind
  mount ile bağlıyor; mount inode'a bağlı olduğu için takas edilen dizin
  container'da hiç görünmez.

## Komutlar

```sh
npm run dev       # http://localhost:5173/
npm run build     # tsc -b && vite build → dist/
npm run preview   # build çıktısını kökten (/) servis eder — canlıyla aynı yol

npx --yes serve docs/prototypes -l 4173   # prototip önizleme (bağımlılık eklemez)
node .claude/skills/3cp-brand-system/scripts/check-contrast.mjs --audit
```
