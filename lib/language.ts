import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

const current = () => document.documentElement.lang === 'id' ? 'id' : 'en';

export function toggleLanguage() {
  const lang = current() === 'id' ? 'en' : 'id';
  document.documentElement.lang = lang;
  try { localStorage.setItem('language', lang); } catch { /* private mode: the choice lasts for this visit */ }
  listeners.forEach(listener => listener());
}

/** The page is built in English. t('English', 'Indonesia') picks the text for the chosen language. */
export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, current, () => 'en');
  return { lang, t: <T>(en: T, id: T) => lang === 'id' ? id : en };
}
