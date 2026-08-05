import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Reads the OS reduced-motion preference. */
function readReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Tracks the user's `prefers-reduced-motion` setting so heavy visuals
 * (the animated hero background, marquees) can fall back to a static
 * presentation.
 *
 * The preference is read during the first render rather than in an effect.
 * Mount-time choreography starts before effects flush, so a hook that reported
 * `false` until after paint would play the entrance once at full motion for
 * exactly the people who asked it not to.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(readReducedMotion);

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    setReduced(query.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', handler);
    return () => query.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export type Theme = 'light' | 'dark';

/** Reads the theme the FOUC-guard script in index.html already stamped. */
function readTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/**
 * Current theme + toggle. The source of truth is the `data-theme` attribute
 * on <html> (set pre-paint by the inline script in index.html); toggling
 * updates the attribute and persists the explicit choice to localStorage.
 * The OS preference is only a fallback for visitors who never toggled —
 * we deliberately don't write it to storage on mount.
 */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(readTheme);

  // Several toggles can be mounted at once (desktop navbar + mobile menu);
  // observing the attribute keeps every instance's icon in sync no matter
  // which one flipped it.
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    // The attribute is the source of truth; state follows it.
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* private mode / storage kapalı — tema yine de bu oturumda geçerli */
    }
    setTheme(next);
  }, []);

  return { theme, toggleTheme };
}

/**
 * Live Istanbul (Europe/Istanbul) time as HH:MM, refreshed every 30s.
 */
export function useIstanbulClock(): string {
  const [time, setTime] = useState('');

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Istanbul',
    });
    const update = () => setTime(formatter.format(new Date()));
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

/**
 * Sunucuda `useEffect`, tarayıcıda `useLayoutEffect`.
 *
 * `useLayoutEffect` sunucuda hiç koşmaz ve React her render'da uyarı basar.
 * Uyarıyı `useEffect`'e geçerek susturmak YANLIŞ olurdu: SiteShell'in kaydırma
 * sıfırlaması View Transitions'ın senkron commit'i içinde koşmak zorunda
 * (gerekçe orada yazılı). Bu takma ad tarayıcı davranışını birebir korur,
 * yalnız prerender sırasında pasif effect'e düşer — orada zaten hiçbir effect
 * çalışmıyor.
 */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
