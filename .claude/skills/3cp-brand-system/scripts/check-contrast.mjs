#!/usr/bin/env node
/**
 * 3CP kontrast denetleyicisi — WCAG 2.1 göreli parlaklık + kontrast oranı.
 *
 * Bu script VAR ki ajan kontrast oranı TAHMİN ETMESİN. Gözle "yeterli görünüyor"
 * demek yasaktır; palet dışı bir çift üretildiği anda burası çalıştırılır.
 *
 * Kullanım:
 *   node check-contrast.mjs --audit
 *       Bağlayıcı paletin tüm anlamlı kombinasyonlarını basar (referans tablo).
 *
 *   node check-contrast.mjs <onplan> <zemin>
 *       Tek çift. Ör: node check-contrast.mjs "#392F5A" "#FFF8F0"
 *
 *   node check-contrast.mjs <onplan> <zemin> --alpha 0.12 --over "#FFF8F0"
 *       Şeffaf ton türetmeleri için: <zemin> rengi --alpha opaklıkla --over
 *       rengi üstüne kompozitlenir, SONRA kontrast ölçülür. Paletten opacity
 *       ile ton türetirken (yumuşak aqua bloğu gibi) DOĞRU yol budur —
 *       ham hex'in oranı, ekranda görünen rengin oranı değildir.
 */

const PALETTE = {
  'floral-white': '#FFF8F0',
  'space-indigo': '#392F5A',
  'pearl-aqua': '#9DD9D2',
  'blushed-brick': '#BC4B51',
  white: '#FFFFFF',
};

/** '#RGB' | '#RRGGBB' → [r, g, b] 0-255 */
function parseHex(input) {
  const hex = String(input).trim().replace(/^#/, '');
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Geçersiz hex: ${input}`);
  }
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

const toHex = (rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0').toUpperCase()).join('');

/** sRGB kanalını lineer ışığa çevirir (WCAG 2.1 tanımı). */
function linearize(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** src'yi alpha opaklıkla dst üstüne kompozitler (düz alfa karışımı). */
const composite = (src, dst, alpha) => src.map((c, i) => c * alpha + dst[i] * (1 - alpha));

/**
 * WCAG kararı. `large` = ≥24px normal veya ≥18.66px bold.
 * UI bileşeni / grafik sınırı eşiği ayrı: 3.0.
 */
function verdict(ratio, { large = false } = {}) {
  const aa = large ? 3.0 : 4.5;
  const aaa = large ? 4.5 : 7.0;
  if (ratio >= aaa) return 'AAA';
  if (ratio >= aa) return 'AA';
  if (ratio >= 3.0) return 'SADECE-BUYUK-METIN/UI';
  return 'BASARISIZ';
}

const fmt = (n) => n.toFixed(2).padStart(6);

function auditTable() {
  const P = PALETTE;
  const rows = [
    ['Gövde metni — indigo / floral white', P['space-indigo'], P['floral-white'], 'varsayılan gövde metni'],
    ['Vurgu metni — brick / floral white', P['blushed-brick'], P['floral-white'], 'yalnız vurgu metni'],
    ['AQUA METİN — aqua / floral white', P['pearl-aqua'], P['floral-white'], 'ASLA metin/ince ikon'],
    ['Buton — beyaz / brick', P.white, P['blushed-brick'], 'birincil CTA olabilir'],
    ['Buton — indigo / aqua', P['space-indigo'], P['pearl-aqua'], 'aqua butonun DOĞRU kullanımı'],
    ['YASAK — beyaz / aqua', P.white, P['pearl-aqua'], 'YASAK'],
    ['Ters — beyaz / indigo', P.white, P['space-indigo'], 'koyu blok üstü metin'],
    ['Ters — floral white / indigo', P['floral-white'], P['space-indigo'], 'koyu blok üstü metin (tercih edilen)'],
  ];

  console.log('3CP bağlayıcı palet — kontrast denetimi (WCAG 2.1)\n');
  console.log('  oran  karar                    kombinasyon');
  console.log('  ----- ------------------------ -----------');
  for (const [label, fg, bg, note] of rows) {
    const ratio = contrast(parseHex(fg), parseHex(bg));
    const v = verdict(ratio);
    const mark = ratio >= 4.5 ? 'OK ' : 'RED';
    console.log(`${fmt(ratio)} ${mark} ${v.padEnd(20)} ${label}  — ${note}`);
  }
  console.log('\nEşikler: normal metin AA 4.5 / AAA 7.0 · büyük metin AA 3.0 / AAA 4.5 · UI sınırı 3.0');
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    console.log(
      [
        'node check-contrast.mjs --audit',
        'node check-contrast.mjs <onplan> <zemin> [--large]',
        'node check-contrast.mjs <onplan> <zemin> --alpha <0-1> --over <renk>',
        '',
        'Palet kısayolları: ' + Object.keys(PALETTE).join(', '),
      ].join('\n'),
    );
    return;
  }
  if (argv.includes('--audit')) return auditTable();

  const positional = argv.filter((a) => !a.startsWith('--'));
  const flag = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i === -1 ? undefined : argv[i + 1];
  };
  const resolve = (v) => parseHex(PALETTE[v] ?? v);

  const [fgIn, bgIn] = positional;
  if (!fgIn || !bgIn) throw new Error('İki renk gerekli: <onplan> <zemin>');

  const fg = resolve(fgIn);
  let bg = resolve(bgIn);

  const alpha = flag('alpha');
  const over = flag('over');
  if (alpha !== undefined) {
    if (!over) throw new Error('--alpha verildiyse --over de gerekli (neyin üstüne kompozitlenecek?)');
    bg = composite(bg, resolve(over), Number(alpha));
    console.log(`Kompozit zemin: ${bgIn} @ ${alpha} üzerine ${over}  →  ${toHex(bg)}`);
  }

  const large = argv.includes('--large');
  const ratio = contrast(fg, bg);
  console.log(`${ratio.toFixed(2)}:1  ${verdict(ratio, { large })}${large ? '  (büyük metin eşikleri)' : ''}`);
  if (ratio < (large ? 3.0 : 4.5)) {
    console.log('RED — bu çift metin için kullanılamaz. Ön planı koyulaştır veya zemini değiştir.');
    process.exitCode = 1;
  }
}

main();
