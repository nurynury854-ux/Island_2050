// ─────────────────────────────────────────────────────────────
//  LanguageContext: which language the site is shown in.
//
//  Any component can do:
//    const { t, lang, setLang } = useLang();
//    <h1>{t('Take office')}</h1>
//  When the language changes, every component using t() re-draws.
//  The choice is remembered in the browser.
// ─────────────────────────────────────────────────────────────

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translate } from './translate.js';

const LANG_KEY = 'island2050.lang';
const LanguageContext = createContext(null);

function savedLang() {
  try {
    return localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

// The Chinese fonts are only downloaded the first time someone switches to Chinese.
function loadChineseFonts() {
  if (document.getElementById('zh-fonts')) return;
  const link = document.createElement('link');
  link.id = 'zh-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700;900&display=swap';
  document.head.appendChild(link);
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(savedLang);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage unavailable: ignore */
    }
  }, []);

  // Tell the browser the page language: picks Chinese fonts, line breaking and screen-reader voice.
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    if (lang === 'zh') loadChineseFonts();
    document.title = lang === 'zh' ? 'Island 2050 · 島嶼 2050' : 'Island 2050';
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t: (text, vars) => translate(lang, text, vars) }),
    [lang, setLang],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
