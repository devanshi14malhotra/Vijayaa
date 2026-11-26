import { create } from 'zustand';
import type { Lang, User } from '../lib/types';

const savedLang = (localStorage.getItem('vj_lang') as Lang | null) ?? (navigator.language?.startsWith('hi') ? 'hi' : 'en');
const savedLowData = localStorage.getItem('vj_lowdata') === '1';

interface AppState {
  user: User | null;
  ready: boolean; // finished the initial /auth/me check
  lang: Lang;
  lowData: boolean;
  unread: number;
  setUser: (u: User | null) => void;
  setReady: () => void;
  setLang: (l: Lang) => void;
  setLowData: (v: boolean) => void;
  setUnread: (n: number) => void;
}

export const useApp = create<AppState>((set) => ({
  user: null,
  ready: false,
  lang: savedLang,
  lowData: savedLowData,
  unread: 0,
  setUser: (user) =>
    set(() => {
      if (user) {
        localStorage.setItem('vj_lang', user.language);
        localStorage.setItem('vj_lowdata', user.lowDataMode ? '1' : '0');
        return { user, lang: user.language, lowData: user.lowDataMode };
      }
      return { user: null };
    }),
  setReady: () => set({ ready: true }),
  setLang: (lang) => {
    localStorage.setItem('vj_lang', lang);
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    set({ lang });
  },
  setLowData: (lowData) => {
    localStorage.setItem('vj_lowdata', lowData ? '1' : '0');
    set({ lowData });
  },
  setUnread: (unread) => set({ unread }),
}));

/** Bilingual helper: t('Hello', 'नमस्ते') returns the string for the current language. */
export function useT() {
  const lang = useApp((s) => s.lang);
  return (en: string, hi: string) => (lang === 'hi' ? hi : en);
}

/** Pick the right field from a bilingual record, e.g. pick(article, 'title') → titleEn / titleHi. */
export function usePick() {
  const lang = useApp((s) => s.lang);
  return (obj: object, base: string): string => {
    const o = obj as Record<string, unknown>;
    const v = o[`${base}${lang === "hi" ? "Hi" : "En"}`] ?? o[`${base}En`];
    return typeof v === 'string' ? v : '';
  };
}
