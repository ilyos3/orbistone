"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLocale = "en" | "uz" | "ru" | "ko";

export const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string; nativeLabel: string }> = [
  { code: "en", label: "EN", nativeLabel: "English" },
  { code: "uz", label: "UZ", nativeLabel: "Oʻzbekcha" },
  { code: "ru", label: "RU", nativeLabel: "Русский" },
  { code: "ko", label: "KO", nativeLabel: "한국어" },
];

const NAV_TRANSLATIONS: Record<AppLocale, Record<string, string>> = {
  en: {
    Dashboard: "Dashboard",
    Markets: "Markets",
    Research: "Research",
    Portfolio: "Portfolio",
    Trading: "Trading",
    Analysis: "Analysis",
    Insights: "Insights",
    "Corporate Finance": "Corporate Finance",
    Advisory: "Advisory",
    Academy: "Academy",
  },
  uz: {
    Dashboard: "Boshqaruv paneli",
    Markets: "Bozorlar",
    Research: "Tahlil va tadqiqot",
    Portfolio: "Portfel",
    Trading: "Savdo",
    Analysis: "Moliyaviy tahlil",
    Insights: "Sharhlar",
    "Corporate Finance": "Korporativ moliya",
    Advisory: "Konsalting",
    Academy: "Akademiya",
  },
  ru: {
    Dashboard: "Дашборд",
    Markets: "Рынки",
    Research: "Исследования",
    Portfolio: "Портфель",
    Trading: "Трейдинг",
    Analysis: "Аналитика",
    Insights: "Инсайты",
    "Corporate Finance": "Корп. финансы",
    Advisory: "Консалтинг",
    Academy: "Академия",
  },
  ko: {
    Dashboard: "대시보드",
    Markets: "마켓",
    Research: "리서치",
    Portfolio: "포트폴리오",
    Trading: "트레이딩",
    Analysis: "재무 분석",
    Insights: "인사이트",
    "Corporate Finance": "기업 금융",
    Advisory: "어드바이저리",
    Academy: "아카데미",
  },
};

const UI_TRANSLATIONS: Record<AppLocale, Record<string, string>> = {
  en: {
    searchPlaceholder: "Search stocks, companies, or topics...",
    sampleData: "Sample Data",
    upgradeTitle: "Upgrade to Premium",
    upgradeDesc: "Get advanced analytics, exclusive research and more.",
    upgradeCta: "Upgrade Now",
    coverageTitle: "Coverage Universe & Global Ticker Search",
    coverageSubtitle: "Select a company or search any stock symbol (e.g., NVDA, TSLA, AMZN, GOOGL, META)",
    lookupBtn: "Lookup",
    sharePrice: "Share Price",
    marketCap: "Market Cap",
    peEvEbitda: "P/E & EV/EBITDA",
    opMarginRoe: "Operating Margin & ROE",
    addToWatchlist: "+ Add to Watchlist",
    directLink: "Direct Link",
    thesisTitle: "Analytical Thesis Summary",
    headquarters: "Headquarters",
    leadership: "Leadership",
    employees: "Employees",
    risksAndPeersTitle: "Key Risk Factors & Peer Set",
    risksAndPeersSub: "Qualitative & comparative context",
    keyRisks: "Key Risks",
    peerTickers: "Peer Comparison Tickers",
    statementsTitle: "Financial Statements ($ Millions)",
    statementsSub: "Income statement, cash flow & balance sheet line items",
    ratiosTitle: "Financial Ratios & Return Metrics",
    ratiosSub: "Margins, capital returns, leverage & valuation multiples",
  },
  uz: {
    searchPlaceholder: "Aksiya, kompaniya yoki mavzuni qidiring...",
    sampleData: "Namuna maʼlumot",
    upgradeTitle: "Premiumga oʻtish",
    upgradeDesc: "Kengaytirilgan tahlil, eksklyuziv tadqiqotlar va boshqalar.",
    upgradeCta: "Hoziroq yangilash",
    coverageTitle: "Qamrov bazasi va global ticker qidiruvi",
    coverageSubtitle: "Kompaniyani tanlang yoki istalgan tikerni kiriting (masalan: NVDA, TSLA, AMZN, GOOGL, META)",
    lookupBtn: "Qidirish",
    sharePrice: "Aksiya narxi",
    marketCap: "Bozor kapitallashuvi",
    peEvEbitda: "P/E va EV/EBITDA",
    opMarginRoe: "Operatsion marja va ROE",
    addToWatchlist: "+ Kuzatuv roʻyxatiga",
    directLink: "Toʻgʻridan-toʻgʻri havola",
    thesisTitle: "Tahliliy tezis xulosasi",
    headquarters: "Bosh ofis",
    leadership: "Rahbariyat",
    employees: "Xodimlar soni",
    risksAndPeersTitle: "Asosiy xatarlar va oʻxshash kompaniyalar",
    risksAndPeersSub: "Sifat va qiyosiy kontekst",
    keyRisks: "Asosiy xatarlar",
    peerTickers: "Taqqoslash tickerlari",
    statementsTitle: "Moliyaviy hisobotlar ($ million)",
    statementsSub: "Foyda va zarar, pul oqimi hamda balans koʻrsatkichlari",
    ratiosTitle: "Moliyaviy koeffitsiyentlar va rentabellik",
    ratiosSub: "Marjalar, kapital qaytishi, qarz yuklamasi va multiplikatorlar",
  },
  ru: {
    searchPlaceholder: "Поиск акций, компаний или тем...",
    sampleData: "Демо-данные",
    upgradeTitle: "Перейти на Premium",
    upgradeDesc: "Расширенная аналитика, эксклюзивные исследования и многое другое.",
    upgradeCta: "Улучшить план",
    coverageTitle: "Список покрытия и глобальный поиск тикеров",
    coverageSubtitle: "Выберите компанию или введите тикер (например: NVDA, TSLA, AMZN, GOOGL, META)",
    lookupBtn: "Найти",
    sharePrice: "Цена акции",
    marketCap: "Капитализация",
    peEvEbitda: "P/E и EV/EBITDA",
    opMarginRoe: "Опер. маржа и ROE",
    addToWatchlist: "+ В список наблюдения",
    directLink: "Прямая ссылка",
    thesisTitle: "Аналитический тезис",
    headquarters: "Штаб-квартира",
    leadership: "Руководство",
    employees: "Сотрудники",
    risksAndPeersTitle: "Ключевые риски и компании-аналоги",
    risksAndPeersSub: "Качественный и сравнительный анализ",
    keyRisks: "Ключевые риски",
    peerTickers: "Тикеры для сравнения",
    statementsTitle: "Финансовая отчётность ($ млн)",
    statementsSub: "Отчёт о прибылях и убытках, денежные потоки и баланс",
    ratiosTitle: "Финансовые коэффициенты и рентабельность",
    ratiosSub: "Маржинальность, доходность капитала, долговая нагрузка и мультипликаторы",
  },
  ko: {
    searchPlaceholder: "종목, 기업 또는 주제 검색...",
    sampleData: "샘플 데이터",
    upgradeTitle: "프리미엄으로 업그레이드",
    upgradeDesc: "고급 분석, 독점 리서치 및 추가 기능을 이용하세요.",
    upgradeCta: "지금 업그레이드",
    coverageTitle: "커버리지 유니버스 및 글로벌 티커 검색",
    coverageSubtitle: "기업을 선택하거나 티커를 검색하세요 (예: NVDA, TSLA, AMZN, GOOGL, META)",
    lookupBtn: "조회",
    sharePrice: "주가",
    marketCap: "시가총액",
    peEvEbitda: "P/E 및 EV/EBITDA",
    opMarginRoe: "영업이익률 및 ROE",
    addToWatchlist: "+ 관심종목 추가",
    directLink: "바로가기",
    thesisTitle: "애널리틱스 투자 테시스 요약",
    headquarters: "본사 위치",
    leadership: "경영진",
    employees: "임직원 수",
    risksAndPeersTitle: "주요 리스크 요인 및 비교 기업군",
    risksAndPeersSub: "정성적 및 비교 분석 컨텍스트",
    keyRisks: "주요 리스크",
    peerTickers: "비교 대상 티커",
    statementsTitle: "재무제표 ($ 백만)",
    statementsSub: "손익계산서, 현금흐름표 및 재무상태표 항목",
    ratiosTitle: "재무 비율 및 수익성 지표",
    ratiosSub: "마진, 자본수익률, 레버리지 및 밸류에이션 배수",
  },
};

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  tNav: (label: string) => string;
  tUi: (key: string) => string;
}

const STORAGE_KEY = "orbistone_locale_v1";

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  tNav: (label) => label,
  tUi: (key) => UI_TRANSLATIONS.en[key] ?? key,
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

  const setLocale = (next: AppLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  };

  const tNav = (label: string) => NAV_TRANSLATIONS[locale]?.[label] ?? label;
  const tUi = (key: string) => UI_TRANSLATIONS[locale]?.[key] ?? UI_TRANSLATIONS.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, tNav, tUi }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
