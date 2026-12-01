"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLocale = "en" | "uz" | "ru" | "ko";

export const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string; nativeLabel: string }> = [
  { code: "en", label: "EN", nativeLabel: "English" },
  { code: "uz", label: "UZ", nativeLabel: "Oʻzbekcha" },
  { code: "ru", label: "RU", nativeLabel: "Русский" },
  { code: "ko", label: "KO", nativeLabel: "한국어" },
];

// Comprehensive English -> [uz, ru, ko] phrase dictionary for the entire Orbistone platform
const PHRASES: Record<string, [string, string, string]> = {
  // Primary Navigation & Sections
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
  "FINANCIAL INTELLIGENCE & ANALYTICS": ["MOLIYAVIY RAZVEDKA VA TAHLIL", "ФИНАНСОВАЯ РАЗВЕДКА И АНАЛИТИКА", "금융 인텔리전스 및 애널리틱스"],

  // Horizontal Subnav Items
  "Executive Overview": ["Ijroiya sharhi", "Общий обзор", "경영진 요약"],
  "Watchlist": ["Kuzatuv roʻyxati", "Список наблюдения", "관심종목"],
  "My Activity": ["Mening faolligim", "Моя активность", "내 활동"],
  "Notifications": ["Bildirishnomalar", "Уведомления", "알림"],
  "Global Markets": ["Global bozorlar", "Глобальные рынки", "글로벌 마켓"],
  "Market Indices": ["Bozor indekslari", "Рыночные индексы", "시장 지수"],
  "Forex Markets": ["Valyuta bozorlari", "Валютный рынок", "외환 시장"],
  "Commodities": ["Xomashyo bozori", "Сырьевые товары", "원자재"],
  "Cryptocurrency": ["Kriptovalyuta", "Криптовалюты", "암호화폐"],
  "Global Exchanges": ["Global birjalar", "Мировые биржи", "글로벌 거래소"],
  "Economic Calendar": ["Iqtisodiy taqvim", "Экономический календарь", "경제 캘린더"],
  "Market Screener": ["Bozor skriniri", "Скринер рынка", "마켓 스크리너"],
  "Equity Research": ["Aksiyalar tahlili", "Анализ акций", "주식 리서치"],
  "Company Profiles": ["Kompaniya profillari", "Профили компаний", "기업 프로필"],
  "Industry Research": ["Soha tadqiqotlari", "Отраслевой анализ", "산업 리서치"],
  "Analyst Reports": ["Tahlilchilar hisobotlari", "Отчёты аналитиков", "애널리스트 리포트"],
  "Earnings Analysis": ["Daromadlar tahlili", "Анализ прибыли", "실적 분석"],
  "Investment Theses": ["Investitsiya tezislari", "Инвест-тезисы", "투자 테시스"],
  "Portfolio Overview": ["Portfel sharhi", "Обзор портфеля", "포트폴리오 개요"],
  "Holdings": ["Aktivlar", "Позиции", "보유 종목"],
  "Asset Allocation": ["Aktivlarni taqsimlash", "Распределение активов", "자산 배분"],
  "Performance Analytics": ["Samaradorlik tahlili", "Аналитика доходности", "성과 분석"],
  "Risk Analytics": ["Xatarlar tahlili", "Анализ рисков", "리스크 분석"],
  "Rebalancing": ["Muvozanatlash", "Ребалансировка", "리밸런싱"],
  "Budget Planner": ["Byudjet rejalashtiruvchi", "Планировщик бюджета", "예산 플래너"],
  "Trading Terminal": ["Savdo terminali", "Торговый терминал", "트레이딩 터미널"],
  "Order Execution": ["Buyurtmalar ijrosi", "Исполнение ордеров", "주문 체결"],
  "Order Book": ["Buyurtmalar kitobi", "Биржевой стакан", "호가창"],
  "Positions & P&L": ["Pozitsiyalar va foyda/zarar", "Позиции и P&L", "포지션 및 손익"],
  "Paper Trading": ["Demo savdo", "Демо-торговля", "모의 투자"],
  "Valuation Models": ["Baholash modellari", "Модели оценки", "밸류에이션 모델"],
  "DCF Calculator": ["DCF kalkulyatori", "Калькулятор DCF", "DCF 계산기"],
  "Comparable Multiples": ["Qiyosiy multiplikatorlar", "Сравнительные мультипликаторы", "비교 멀티플"],
  "Financial Ratios": ["Moliyaviy koeffitsiyentlar", "Финансовые коэффициенты", "재무 비율"],
  "Scenario Modeling": ["Ssenariy modellashtirish", "Сценарное моделирование", "시나리오 모델링"],
  "Market Commentary": ["Bozor sharhlari", "Комментарии рынка", "시장 코멘터리"],
  "Macro Strategy": ["Makro strategiya", "Макростратегия", "거시 전략"],
  "Sector Briefs": ["Sektor sharhlari", "Обзоры секторов", "섹터 브리핑"],
  "Research Notes": ["Tahliliy eslatmalar", "Заметки аналитиков", "리서치 노트"],
  "Capital Structure": ["Kapital tuzilmasi", "Структура капитала", "자본 구조"],
  "M&A Advisory": ["M&A maslahati", "Сопровождение M&A", "M&A 자문"],
  "Debt & Equity": ["Qarz va kapital", "Долг и капитал", "부채 및 자본"],
  "Capital Allocation": ["Kapital taqsimoti", "Распределение капитала", "자본 배분"],
  "Wealth Planning": ["Boylikni rejalashtirish", "Управление капиталом", "자산 설계"],
  "Institutional Advisory": ["Institutsional maslahat", "Институциональный консалтинг", "기관 자문"],
  "Risk Governance": ["Xatarlarni boshqarish", "Управление рисками", "리스크 거버넌스"],
  "Learning Tracks": ["Oʻquv yoʻnalishlari", "Учебные треки", "학습 트랙"],
  "Valuation Courses": ["Baholash kurslari", "Курсы по оценке", "밸류에이션 강좌"],
  "Case Studies": ["Amaliy keyslar", "Кейс-стади", "사례 연구"],
  "Glossary": ["Atamalar lugʻati", "Глоссарий", "용어 사전"],

  // Header & Sidebar Common UI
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

  // Research & Financial Tables
  "Coverage Universe & Global Ticker Search": [
    "Qamrov bazasi va global ticker qidiruvi",
    "Список покрытия и глобальный поиск тикеров",
    "커버리지 유니버스 및 글로벌 티커 검색",
  ],
  "Select a company or search any stock symbol (e.g., NVDA, TSLA, AMZN, GOOGL, META)": [
    "Kompaniyani tanlang yoki istalgan tikerni kiriting (masalan: NVDA, TSLA, AMZN, GOOGL, META)",
    "Выберите компанию или введите тикер (например: NVDA, TSLA, AMZN, GOOGL, META)",
    "기업을 선택하거나 티커를 검색하세요 (예: NVDA, TSLA, AMZN, GOOGL, META)",
  ],
  "Any ticker: AMD, BTC, 005930.KS, SPY...": [
    "Istalgan tiker: AMD, BTC, 005930.KS, SPY...",
    "Любой тикер: AMD, BTC, 005930.KS, SPY...",
    "티커 입력: AMD, BTC, 005930.KS, SPY...",
  ],
  Lookup: ["Qidirish", "Найти", "조회"],
  "Share Price": ["Aksiya narxi", "Цена акции", "주가"],
  "Market Cap": ["Bozor kapitallashuvi", "Капитализация", "시가총액"],
  "P/E & EV/EBITDA": ["P/E va EV/EBITDA", "P/E и EV/EBITDA", "P/E 및 EV/EBITDA"],
  "Operating Margin & ROE": ["Operatsion marja va ROE", "Опер. маржа и ROE", "영업이익률 및 ROE"],
  "+ Add to Watchlist": ["+ Kuzatuv roʻyxatiga", "+ В список наблюдения", "+ 관심종목 추가"],
  "Direct Link": ["Toʻgʻridan-toʻgʻri havola", "Прямая ссылка", "바로가기"],
  "Analytical Thesis Summary": ["Tahliliy tezis xulosasi", "Аналитический тезис", "애널리틱스 투자 테시스 요약"],
  "ANALYTICAL THESIS SUMMARY": ["TAHLILIY TEZIS XULOSASI", "АНАЛИТИЧЕСКИЙ ТЕЗИС", "애널리틱스 투자 테시스 요약"],
  Headquarters: ["Bosh ofis", "Штаб-квартира", "본사 위치"],
  Leadership: ["Rahbariyat", "Руководство", "경영진"],
  Employees: ["Xodimlar soni", "Сотрудники", "임직원 수"],
  "Key Risk Factors & Peer Set": [
    "Asosiy xatarlar va oʻxshash kompaniyalar",
    "Ключевые риски и компании-аналоги",
    "주요 리스크 요인 및 비교 기업군",
  ],
  "Qualitative & comparative context": [
    "Sifat va qiyosiy kontekst",
    "Качественный и сравнительный анализ",
    "정성적 및 비교 분석 컨텍스트",
  ],
  "Key Risks": ["Asosiy xatarlar", "Ключевые риски", "주요 리스크"],
  "KEY RISKS": ["ASOSIY XATARLAR", "КЛЮЧЕВЫЕ РИСКИ", "주요 리스크"],
  "Peer Comparison Tickers": ["Taqqoslash tickerlari", "Тикеры для сравнения", "비교 대상 티커"],
  "PEER COMPARISON TICKERS": ["TAQQOSLASH TIKERLARI", "ТИКЕРЫ ДЛЯ СРАВНЕНИЯ", "비교 대상 티커"],
  "Financial Statements ($ Millions)": [
    "Moliyaviy hisobotlar ($ million)",
    "Финансовая отчётность ($ млн)",
    "재무제표 ($ 백만)",
  ],
  "Income statement, cash flow & balance sheet line items": [
    "Foyda va zarar, pul oqimi hamda balans koʻrsatkichlari",
    "Отчёт о прибылях и убытках, денежные потоки и баланс",
    "손익계산서, 현금흐름표 및 재무상태표 항목",
  ],
  "Financial Ratios & Return Metrics": [
    "Moliyaviy koeffitsiyentlar va rentabellik",
    "Финансовые коэффициенты и рентабельность",
    "재무 비율 및 수익성 지표",
  ],
  "Margins, capital returns, leverage & valuation multiples": [
    "Marjalar, kapital qaytishi, qarz yuklamasi va multiplikatorlar",
    "Маржинальность, доходность капитала, долговая нагрузка и мультипликаторы",
    "마진, 자본수익률, 레버리지 및 밸류에이션 배수",
  ],
  Period: ["Davr", "Период", "기간"],
  PERIOD: ["DAVR", "ПЕРИОД", "기간"],
  "Revenue ($M)": ["Daromad ($M)", "Выручка ($M)", "매출 ($M)"],
  "REVENUE ($M)": ["DAROMAD ($M)", "ВЫРУЧКА ($M)", "매출 ($M)"],
  "Gross Profit ($M)": ["Yalpi foyda ($M)", "Валовая прибыль ($M)", "매출총이익 ($M)"],
  "GROSS PROFIT ($M)": ["YALPI FOYDA ($M)", "ВАЛОВАЯ ПРИБЫЛЬ ($M)", "매출총이익 ($M)"],
  "Op. Income ($M)": ["Operatsion foyda ($M)", "Опер. прибыль ($M)", "영업이익 ($M)"],
  "OP. INCOME ($M)": ["OPERATSION FOYDA ($M)", "ОПЕР. ПРИБЫЛЬ ($M)", "영업이익 ($M)"],
  "EBITDA ($M)": ["EBITDA ($M)", "EBITDA ($M)", "EBITDA ($M)"],
  "Net Income ($M)": ["Sof foyda ($M)", "Чистая прибыль ($M)", "순이익 ($M)"],
  "NET INCOME ($M)": ["SOF FOYDA ($M)", "ЧИСТАЯ ПРИБЫЛЬ ($M)", "순이익 ($M)"],
  "FCF ($M)": ["Erkin pul oqimi ($M)", "Свободный денежный поток ($M)", "잉여현금흐름 ($M)"],
  "Total Assets ($M)": ["Jami aktivlar ($M)", "Всего активов ($M)", "총자산 ($M)"],
  "TOTAL ASSETS ($M)": ["JAMI AKTIVLAR ($M)", "ВСЕГО АКТИВОВ ($M)", "총자산 ($M)"],
  "Total Equity ($M)": ["Xususiy kapital ($M)", "Собственный капитал ($M)", "총자본 ($M)"],
  "TOTAL EQUITY ($M)": ["XUSUSIY KAPITAL ($M)", "СОБСТВЕННЫЙ КАПИТАЛ ($M)", "총자본 ($M)"],
  "Total Debt ($M)": ["Jami qarz ($M)", "Общий долг ($M)", "총부채 ($M)"],
  "TOTAL DEBT ($M)": ["JAMI QARZ ($M)", "ОБЩИЙ ДОЛГ ($M)", "총부채 ($M)"],
  "Gross Margin": ["Yalpi marja", "Валовая маржа", "매출총이익률"],
  "Net Margin": ["Sof marja", "Чистая маржа", "순이익률"],
  "Debt / Equity": ["Qarz / Kapital", "Долг / Капитал", "부채비율 (D/E)"],
  "FCF Yield": ["FCF daromadliligi", "Доходность FCF", "FCF 수익률"],

  // Budget Planner & Portfolio
  "Personal & Portfolio Budget Planner": [
    "Shaxsiy va portfel byudjet rejalashtiruvchisi",
    "Планировщик личного и портфельного бюджета",
    "개인 및 포트폴리오 예산 플래너",
  ],
  "Monthly Income": ["Oylik daromad", "Ежемесячный доход", "월간 수입"],
  "Monthly Expenses": ["Oylik xarajatlar", "Ежемесячные расходы", "월간 지출"],
  "Net Monthly Savings": ["Sof oylik jamgʻarma", "Чистые сбережения в месяц", "월간 순저축"],
  "Savings Rate": ["Jamgʻarma ulushi", "Норма сбережений", "저축률"],
  "Add Transaction": ["Tranzaksiya qoʻshish", "Добавить операцию", "거래 내역 추가"],
  Income: ["Daromad", "Доход", "수입"],
  Expense: ["Xarajat", "Расход", "지출"],
  Category: ["Kategoriya", "Категория", "카테고리"],
  Amount: ["Miqdor", "Сумма", "금액"],
  Description: ["Tavsif", "Описание", "설명"],
  Date: ["Sana", "Дата", "날짜"],
  Status: ["Holat", "Статус", "상태"],
  Action: ["Amal", "Действие", "작업"],
  Save: ["Saqlash", "Сохранить", "저장"],
  Cancel: ["Bekor qilish", "Отмена", "취소"],
  Delete: ["Oʻchirish", "Удалить", "삭제"],
  Edit: ["Tahrirlash", "Редактировать", "수정"],
  Reset: ["Tiklash", "Сбросить", "초기화"],
  "Save Note": ["Eslatmani saqlash", "Сохранить заметку", "메모 저장"],
  "All Screened Assets": ["Barcha aktivlar", "Все активы", "전체 스크리닝 종목"],
  "Session Gainers": ["Oʻsgan aktivlar", "Лидеры роста", "상승 종목"],
  "Session Decliners": ["Pasaygan aktivlar", "Лидеры падения", "하락 종목"],
  "TRACKED INSTRUMENTS": ["KUZATILAYOTGAN INSTRUMENTLAR", "ОТСЛЕЖИВАЕМЫЕ ИНСТРУМЕНТЫ", "추적 중인 종목 수"],
  "TOP PERFORMER": ["ENG YAXSHI NATIJA", "ЛИДЕР СЕССИИ", "최고 수익 종목"],
  "SESSION BREADTH": ["BOZOR KENGLIGI", "ШИРИНА РЫНКА", "시장 등락 비율"],
  "WEAKEST MOVER": ["ENG PAST NATIJA", "АУТСАЙДЕР СЕССИИ", "최저 수익 종목"],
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

function translateString(raw: string, locale: AppLocale): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // Handle "03 · Research" style section badges
  const numPrefixMatch = trimmed.match(/^(\d{2}\s*·\s*)(.+)$/);
  if (numPrefixMatch) {
    const [, prefix, rest] = numPrefixMatch;
    const baseEn = REVERSE_LOOKUP.get(rest) ?? rest;
    if (locale === "en") return `${prefix}${baseEn}`;
    const entry = PHRASES[baseEn];
    if (entry) return `${prefix}${entry[LOCALE_INDEX[locale]]}`;
  }

  const baseEn = REVERSE_LOOKUP.get(trimmed);
  if (!baseEn) return raw;

  const translated =
    locale === "en" ? baseEn : PHRASES[baseEn]?.[LOCALE_INDEX[locale]] ?? baseEn;

  return raw.replace(trimmed, translated);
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

  // Automatically translate matching visible text nodes & input placeholders across the whole app
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;

    const applyTranslations = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null = walker.nextNode();
      while (node) {
        const parentTag = node.parentElement?.tagName;
        if (parentTag !== "SCRIPT" && parentTag !== "STYLE" && node.nodeValue) {
          const nextVal = translateString(node.nodeValue, locale);
          if (nextVal !== node.nodeValue) {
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
          const orig = el.getAttribute("data-orig-placeholder") || el.placeholder;
          if (!el.getAttribute("data-orig-placeholder")) {
            el.setAttribute("data-orig-placeholder", orig);
          }
          const translatedPlaceholder = translateString(orig, locale);
          if (el.placeholder !== translatedPlaceholder) {
            el.placeholder = translatedPlaceholder;
          }
        });
      }
    };

    applyTranslations(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((added) => applyTranslations(added));
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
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
