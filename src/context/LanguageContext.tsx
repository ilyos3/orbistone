"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLocale = "en" | "uz" | "ru" | "ko";

export const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string; nativeLabel: string }> = [
  { code: "en", label: "EN", nativeLabel: "English" },
  { code: "uz", label: "UZ", nativeLabel: "Oʻzbekcha" },
  { code: "ru", label: "RU", nativeLabel: "Русский" },
  { code: "ko", label: "KO", nativeLabel: "한국어" },
];

const TICKER_ALLOWLIST = new Set([
  "AAPL", "MSFT", "JPM", "NVDA", "TSLA", "AMZN", "GOOGL", "META", "AMD", "BTC", "ETH",
  "SOL", "XRP", "BNB", "ADA", "SPY", "QQQ", "DIA", "TALA", "USD", "EUR", "JPY", "GBP",
  "KRW", "AUD", "CHF", "NYSE", "NASDAQ", "KRX", "TSE", "LSE", "EST", "LIVE", "DEMO",
  "API", "DCF", "ROE", "ROA", "ROIC", "EBITDA", "FCF", "CPI", "FOMC", "NFP", "BOK",
  "GDP", "PMI", "P&L", "EN", "UZ", "RU", "KO", "005930.KS", "^KS11", "^FTSE", "^GSPC",
  "^IXIC", "^DJI", "^N225", "FY2023", "FY2024", "FY2025E", "WTI", "BRENT", "XAU", "XAG",
  "US30", "US500", "USTECH", "EUR/USD", "USD/KRW", "USD/UZS", "USD/RUB",
]);

const PHRASES: Record<string, [string, string, string]> = {
  searchPlaceholder: [
    "Qidirish...",
    "Поиск...",
    "검색...",
  ],
  // Primary Navigation
  Dashboard: ["Boshqaruv paneli", "Дашборд", "대시보드"],
  Markets: ["Bozorlar", "Рынки", "마켓"],
  Research: ["Tahlil va tadqiqot", "Исследования", "리서치"],
  Portfolio: ["Portfel", "Портфель", "포트폴리오"],
  Trading: ["Savdo", "Трейдинг", "트레이딩"],
  Analysis: ["Moliyaviy tahlil", "Аналитика", "재무 분석"],
  Insights: ["Sharhlar", "Инсайты", "인사이트"],
  "Corporate Finance": ["Korporativ moliya", "Корп. финансы", "기업 금융"],
  Advisory: ["Konsalting", "Консалтинг", "어드바이저리"],
  Academy: ["Akademiya", "Академия", "아카데미"],
  "FINANCIAL INTELLIGENCE & ANALYTICS": [
    "MOLIYAVIY RAZVEDKA VA TAHLIL",
    "ФИНАНСОВАЯ РАЗВЕДКА И АНАЛИТИКА",
    "금융 인텔리전스 및 애널리틱스",
  ],
  "ORBISTONE · FINANCIAL INTELLIGENCE": [
    "ORBISTONE · MOLIYAVIY RAZVEDKA",
    "ORBISTONE · ФИНАНСОВАЯ РАЗВЕДКА",
    "ORBISTONE · 파이낸셜 인텔리전스",
  ],

  // Markets Subpages & Categories
  "Overview & Live Charts": [
    "Umumiy koʻrinish va jonli grafiklar",
    "Обзор и живые графики",
    "개요 및 실시간 차트",
  ],
  Indices: ["Indekslar", "Индексы", "지수"],
  Currencies: ["Valyutalar", "Валюты", "통화"],
  Commodities: ["Xomashyo", "Сырьё", "원자재"],
  Cryptocurrency: ["Kriptovalyuta", "Криптовалюты", "암호화폐"],
  Stocks: ["Aksiyalar", "Акции", "주식"],
  Futures: ["Fyucherslar", "Фьючерсы", "선물"],
  "Economic Calendar": ["Iqtisodiy taqvim", "Экономический календарь", "경제 캘린더"],
  Screener: ["Skriner", "Скринер", "스크리너"],
  Watchlist: ["Kuzatuv roʻyxati", "Список наблюдения", "관심종목"],
  "Live Charts": ["Jonli grafiklar", "Живые графики", "실시간 차트"],
  "Market Overview": ["Bozor sharhi", "Обзор рынка", "시장 개요"],
  "Instrument": ["Instrument", "Инструмент", "종목"],
  "Last": ["Oxirgi narx", "Последняя цена", "현재가"],
  "Chg.": ["Oʻzgarish", "Изм.", "변동"],
  "Chg. %": ["Oʻzgarish %", "Изм. %", "변동률"],
  "High": ["Maks.", "Макс.", "고가"],
  "Low": ["Min.", "Мин.", "저가"],
  "Prev. Close": ["Oldingi yopilish", "Пред. закрытие", "전일 종가"],
  "Volume": ["Hajm", "Объём", "거래량"],
  "Search ticker or name...": [
    "Ticker yoki nomni qidiring...",
    "Поиск тикера или названия...",
    "티커 또는 종목명 검색...",
  ],
  "Refresh Now": ["Hoziroq yangilash", "Обновить сейчас", "즉시 새로고침"],
  "Auto-Sync Active": ["Avto-sinxron faol", "Автообновление активно", "자동 동기화 활성"],
  "Selected Instrument": ["Tanlangan instrument", "Выбранный инструмент", "선택된 종목"],
  "Popular Instruments": ["Mashhur instrumentlar", "Популярные инструменты", "인기 종목"],
  "Market Movers & Breadth": ["Bozor harakati va kengligi", "Динамика и ширина рынка", "시장 주도주 및 등락"],
  "All Screened Assets": ["Barcha aktivlar", "Все активы", "전체 스크리닝 종목"],
  "Session Gainers": ["Oʻsgan aktivlar", "Лидеры роста", "상승 종목"],
  "Session Decliners": ["Pasaygan aktivlar", "Лидеры падения", "하락 종목"],
  "TRACKED INSTRUMENTS": ["KUZATILAYOTGAN INSTRUMENTLAR", "ОТСЛЕЖИВАЕМЫЕ ИНСТРУМЕНТЫ", "추적 중인 종목 수"],
  "TOP PERFORMER": ["ENG YAXSHI NATIJA", "ЛИДЕР СЕССИИ", "최고 수익 종목"],
  "SESSION BREADTH": ["BOZOR KENGLIGI", "ШИРИНА РЫНКА", "시장 등락 비율"],
  "WEAKEST MOVER": ["ENG PAST NATIJA", "АУТСАЙДЕР СЕССИИ", "최저 수익 종목"],
  "Event": ["Hodisa", "Событие", "이벤트"],
  "Country": ["Davlat", "Страна", "국가"],
  "Impact": ["Taʼsir", "Важность", "중요도"],
  "Actual": ["Haqiqiy", "Факт", "실제"],
  "Forecast": ["Prognoz", "Прогноз", "예측"],
  "Previous": ["Oldingi", "Пред.", "이전"],
  "High Impact": ["Yuqori taʼsir", "Высокая", "높음"],
  "Medium Impact": ["Oʻrta taʼsir", "Средняя", "중간"],

  // Subnav & Common UI
  "Executive Overview": ["Ijroiya sharhi", "Общий обзор", "경영진 요약"],
  Overview: ["Umumiy koʻrinish", "Обзор", "개요"],
  "Market Snapshot": ["Bozor holati", "Снимок рынка", "시장 스냅샷"],
  "My Activity": ["Mening faolligim", "Моя активность", "내 활동"],
  Notifications: ["Bildirishnomalar", "Уведомления", "알림"],
  "Global Markets": ["Global bozorlar", "Глобальные рынки", "글로벌 마켓"],
  "Market Indices": ["Bozor indekslari", "Рыночные индексы", "시장 지수"],
  "Forex Markets": ["Valyuta bozorlari", "Валютный рынок", "외환 시장"],
  "Global Exchanges": ["Global birjalar", "Мировые биржи", "글로벌 거래소"],
  "Market Screener": ["Bozor skriniri", "Скринер рынка", "마켓 스크리너"],
  "Explore markets. Analyze value. Build wealth.": [
    "Bozorlarni oʻrganing. Qiymatni tahlil qiling. Kapital yarating.",
    "Изучайте рынки. Оценивайте стоимость. Приумножайте капитал.",
    "시장을 탐색하고, 가치를 분석하며, 자산을 키우세요.",
  ],
  Equities: ["Aksiyalar", "Акции", "주식"],
  ETFs: ["ETF fondlari", "ETF-фонды", "ETF"],
  Cash: ["Naqd pul", "Денежные средства", "현금"],
  Others: ["Boshqalar", "Прочее", "기타"],
  "Total Value": ["Jami qiymat", "Общая стоимость", "총 평가액"],
  "View Portfolio": ["Portfelni koʻrish", "Открыть портфель", "포트폴리오 보기"],
  "Hover any glowing market hub": [
    "Yorqin bozor markaziga kursor bosing",
    "Наведите на любой активный рыночный узел",
    "빛나는 마켓 허브 위에 마우스를 올려보세요",
  ],
  "U.S. Markets": ["AQSh bozorlari", "Рынки США", "미국 증시"],
  "European Markets": ["Yevropa bozorlari", "Рынки Европы", "유럽 증시"],
  "Asian Markets": ["Osiyo bozorlari", "Рынки Азии", "아시아 증시"],
  "Recent Research": ["Soʻnggi tahlillar", "Недавние исследования", "최근 리서치"],
  "Top Movers": ["Eng faol harakatlar", "Лидеры движения", "주요 변동 종목"],
  "Quick Tools": ["Tezkor vositalar", "Быстрые инструменты", "빠른 도구"],
  "View All": ["Barchasini koʻrish", "Смотреть все", "전체 보기"],
  "Search stocks, companies, or topics...": [
    "Aksiya, kompaniya yoki mavzuni qidiring...",
    "Поиск акций, компаний или тем...",
    "종목, 기업 또는 주제 검색...",
  ],
  "Sample Data": ["Namuna maʼlumot", "Демо-данные", "샘플 데이터"],
  "SAMPLE DATA": ["NAMUNA MAʼLUMOT", "ДЕМО-ДАННЫЕ", "샘플 데이터"],
  "Upgrade to Premium": ["Premiumga oʻtish", "Перейти на Premium", "프리미엄으로 업그레이드"],
  "Get advanced analytics, exclusive research and more.": [
    "Kengaytirilgan tahlil, eksklyuziv tadqiqotlar va boshqalar.",
    "Расширенная аналитика, эксклюзивные исследования и многое другое.",
    "고급 분석, 독점 리서치 및 추가 기능을 이용하세요.",
  ],
  "Upgrade Now": ["Hoziroq yangilash", "Улучшить план", "지금 업그레이드"],
  "Sign In": ["Kirish", "Войти", "로그인"],
  "Sign Out": ["Chiqish", "Выйти", "로그아웃"],
  "Active User Profile": ["Faol foydalanuvchi profili", "Профиль пользователя", "활성 사용자 프로필"],
  "Apply Profile": ["Profilni saqlash", "Применить профиль", "프로필 적용"],
};

const LOCALE_INDEX: Record<Exclude<AppLocale, "en">, number> = {
  uz: 0,
  ru: 1,
  ko: 2,
};

const REVERSE_LOOKUP = new Map<string, string>();
for (const [enText, [uzText, ruText, koText]] of Object.entries(PHRASES)) {
  REVERSE_LOOKUP.set(enText, enText);
  REVERSE_LOOKUP.set(uzText, enText);
  REVERSE_LOOKUP.set(ruText, enText);
  REVERSE_LOOKUP.set(koText, enText);
}

function translateTemplate(text: string, locale: AppLocale): string | null {
  const wsMatch = text.match(
    /^Dedicated\s+(.+?)\s+workspace\s+inside\s+(.+?),\s*structured for financial analysis, tracking, and decision support\.?$/i
  );
  if (wsMatch) {
    const pageName = translateString(wsMatch[1], locale);
    const sectionName = translateString(wsMatch[2], locale);
    if (locale === "uz") {
      return `${sectionName} ichidagi maxsus "${pageName}" ish maydoni — moliyaviy tahlil, kuzatuv va qaror qabul qilish uchun moʻljallangan.`;
    }
    if (locale === "ru") {
      return `Рабочая область «${pageName}» внутри раздела ${sectionName} для финансового анализа, мониторинга и принятия решений.`;
    }
    if (locale === "ko") {
      return `${sectionName} 내 전용 "${pageName}" 워크스페이스 — 재무 분석, 추적 및 의사결정을 위해 구성되었습니다.`;
    }
    return `Dedicated ${pageName} workspace inside ${sectionName}, structured for financial analysis, tracking, and decision support.`;
  }

  const runMatch = text.match(/^Run\s+(.+?)\s+Analysis$/i);
  if (runMatch) {
    const pageName = translateString(runMatch[1], locale);
    if (locale === "uz") return `"${pageName}" tahlilini ishga tushirish`;
    if (locale === "ru") return `Запустить анализ: ${pageName}`;
    if (locale === "ko") return `${pageName} 분석 실행`;
    return `Run ${pageName} Analysis`;
  }

  const bdMatch = text.match(/^(.+?)\s+Data Breakdown$/i);
  if (bdMatch) {
    const pageName = translateString(bdMatch[1], locale);
    if (locale === "uz") return `${pageName} — maʼlumotlar tafsiloti`;
    if (locale === "ru") return `Детализация данных: ${pageName}`;
    if (locale === "ko") return `${pageName} 데이터 세부 내역`;
    return `${pageName} Data Breakdown`;
  }

  const notesMatch = text.match(/^Notes for\s+(.+)$/i);
  if (notesMatch) {
    const pageName = translateString(notesMatch[1], locale);
    if (locale === "uz") return `"${pageName}" uchun eslatmalar`;
    if (locale === "ru") return `Заметки для раздела «${pageName}»`;
    if (locale === "ko") return `${pageName} 메모`;
    return `Notes for ${pageName}`;
  }

  const addNoteMatch = text.match(/^Add a note specific to\s+(.+?)(\.\.\.)?$/i);
  if (addNoteMatch) {
    const pageName = translateString(addNoteMatch[1], locale);
    if (locale === "uz") return `"${pageName}" boʻyicha eslatma kiriting...`;
    if (locale === "ru") return `Добавьте заметку для «${pageName}»...`;
    if (locale === "ko") return `${pageName} 관련 메모를 입력하세요...`;
    return `Add a note specific to ${pageName}...`;
  }

  const welcomeMatch = text.match(/^Welcome back,\s*(.+?)!$/i);
  if (welcomeMatch) {
    const userName = welcomeMatch[1].trim();
    if (locale === "uz") return `Xush kelibsiz, ${userName}!`;
    if (locale === "ru") return `С возвращением, ${userName}!`;
    if (locale === "ko") return `다시 오신 것을 환영합니다, ${userName}님!`;
    return `Welcome back, ${userName}!`;
  }

  return null;
}

function translateString(raw: string, locale: AppLocale): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // Keep tickers and pure numbers/symbols untouched
  if (TICKER_ALLOWLIST.has(trimmed.toUpperCase())) return raw;
  if (/^[+\-]?\d[\d.,%xX$€₩¥₽\s:AMPM/]*$/.test(trimmed)) return raw;

  const numPrefixMatch = trimmed.match(/^(\d{2}\s*·\s*)(.+)$/);
  if (numPrefixMatch) {
    const [, prefix, rest] = numPrefixMatch;
    const baseEn = REVERSE_LOOKUP.get(rest) ?? rest;
    if (locale === "en") return raw.replace(trimmed, `${prefix}${baseEn}`);
    const entry = PHRASES[baseEn];
    if (entry) return raw.replace(trimmed, `${prefix}${entry[LOCALE_INDEX[locale]]}`);
  }

  const tpl = translateTemplate(trimmed, locale);
  if (tpl) return raw.replace(trimmed, tpl);

  const baseEn = REVERSE_LOOKUP.get(trimmed);
  if (baseEn) {
    const translated =
      locale === "en" ? baseEn : PHRASES[baseEn]?.[LOCALE_INDEX[locale]] ?? baseEn;
    return raw.replace(trimmed, translated);
  }

  let updated = trimmed;
  for (const [enKey, [uzVal, ruVal, koVal]] of Object.entries(PHRASES)) {
    if (enKey.length < 3 || TICKER_ALLOWLIST.has(enKey.toUpperCase())) continue;
    const allVariants = [enKey, uzVal, ruVal, koVal];
    const targetVal =
      locale === "en"
        ? enKey
        : locale === "uz"
        ? uzVal
        : locale === "ru"
        ? ruVal
        : koVal;

    for (const variant of allVariants) {
      if (variant && variant !== targetVal && updated.includes(variant)) {
        updated = updated.split(variant).join(targetVal);
      }
    }
  }

  return updated !== trimmed ? raw.replace(trimmed, updated) : raw;
}

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  tNav: (label: string) => string;
  tUi: (key: string) => string;
  tText: (text: string) => string;
}

const STORAGE_KEY = "orbistone_locale_v1";

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  tNav: (label) => label,
  tUi: (key) => key,
  tText: (text) => text,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as AppLocale | null;
      if (saved && ["en", "uz", "ru", "ko"].includes(saved)) {
        setLocaleState(saved);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;

    const applyTranslations = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null = walker.nextNode();
      while (node) {
        const parentTag = node.parentElement?.tagName;
        if (parentTag !== "SCRIPT" && parentTag !== "STYLE" && !node.parentElement?.closest("[data-no-translate]") && node.nodeValue) {
          const current = node.nodeValue;
          const nextVal = translateString(current, locale);
          if (node.nodeValue !== nextVal) {
            node.nodeValue = nextVal;
          }
        }
        node = walker.nextNode();
      }

      if (root instanceof HTMLElement || root instanceof Document) {
        const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          "input[placeholder], textarea[placeholder]"
        );
        inputs.forEach((el) => {
          const translatedPlaceholder = translateString(el.placeholder, locale);
          if (el.placeholder !== translatedPlaceholder) {
            el.placeholder = translatedPlaceholder;
          }
        });
      }
    };

    applyTranslations(document.body);

    const observer = new MutationObserver((mutations) => {
      observer.disconnect();
      for (const mutation of mutations) {
        if (mutation.type === "characterData" && mutation.target.nodeValue) {
          const nextVal = translateString(mutation.target.nodeValue, locale);
          if (mutation.target.nodeValue !== nextVal) {
            mutation.target.nodeValue = nextVal;
          }
        } else {
          mutation.addedNodes.forEach((added) => applyTranslations(added));
        }
      }
      observer.observe(document.body, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    });

    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    const intervalId = window.setInterval(() => {
      applyTranslations(document.body);
    }, 600);

    return () => {
      observer.disconnect();
      window.clearInterval(intervalId);
    };
  }, [locale]);

  const setLocale = (next: AppLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  };

  const tNav = (label: string) => translateString(label, locale);
  const tUi = (key: string) => translateString(key, locale);
  const tText = (text: string) => translateString(text, locale);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, tNav, tUi, tText }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
