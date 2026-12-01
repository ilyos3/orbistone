"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLocale = "en" | "uz" | "ru" | "ko";

export const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string; nativeLabel: string }> = [
  { code: "en", label: "EN", nativeLabel: "English" },
  { code: "uz", label: "UZ", nativeLabel: "Oʻzbekcha" },
  { code: "ru", label: "RU", nativeLabel: "Русский" },
  { code: "ko", label: "KO", nativeLabel: "한국어" },
];

// Protected stock tickers, currency/exchange codes, and financial acronyms
const TICKER_ALLOWLIST = new Set([
  "AAPL", "MSFT", "JPM", "NVDA", "TSLA", "AMZN", "GOOGL", "META", "AMD", "BTC", "ETH",
  "SOL", "XRP", "BNB", "ADA", "SPY", "QQQ", "DIA", "TALA", "USD", "EUR", "JPY", "GBP",
  "KRW", "AUD", "CHF", "NYSE", "NASDAQ", "KRX", "TSE", "LSE", "EST", "LIVE", "DEMO",
  "API", "DCF", "ROE", "ROA", "ROIC", "EBITDA", "FCF", "CPI", "FOMC", "NFP", "BOK",
  "GDP", "PMI", "P&L", "EN", "UZ", "RU", "KO", "005930.KS", "^KS11", "^FTSE", "^GSPC",
  "^IXIC", "^DJI", "^N225", "FY2023", "FY2024", "FY2025E",
]);

// English -> [uz, ru, ko]
const PHRASES: Record<string, [string, string, string]> = {
  // Primary sections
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

  // Subpages and navigation tabs
  "Executive Overview": ["Ijroiya sharhi", "Общий обзор", "경영진 요약"],
  Overview: ["Umumiy koʻrinish", "Обзор", "개요"],
  "Market Snapshot": ["Bozor holati", "Снимок рынка", "시장 스냅샷"],
  Watchlist: ["Kuzatuv roʻyxati", "Список наблюдения", "관심종목"],
  "My Activity": ["Mening faolligim", "Моя активность", "내 활동"],
  Notifications: ["Bildirishnomalar", "Уведомления", "알림"],
  "Global Markets": ["Global bozorlar", "Глобальные рынки", "글로벌 마켓"],
  "Market Indices": ["Bozor indekslari", "Рыночные индексы", "시장 지수"],
  "Forex Markets": ["Valyuta bozorlari", "Валютный рынок", "외환 시장"],
  Commodities: ["Xomashyo bozori", "Сырьевые товары", "원자재"],
  Cryptocurrency: ["Kriptovalyuta", "Криптовалюты", "암호화폐"],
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
  Holdings: ["Aktivlar", "Позиции", "보유 종목"],
  "Asset Allocation": ["Aktivlarni taqsimlash", "Распределение активов", "자산 배분"],
  "Performance Analytics": ["Samaradorlik tahlili", "Аналитика доходности", "성과 분석"],
  "Risk Analytics": ["Xatarlar tahlili", "Анализ рисков", "리스크 분석"],
  Rebalancing: ["Muvozanatlash", "Ребалансировка", "리밸런싱"],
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
  Glossary: ["Atamalar lugʻati", "Глоссарий", "용어 사전"],

  // Dashboard, asset classes, and common UI strings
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
  "No recent research activity yet.": [
    "Hozircha soʻnggi tahlil faolligi yoʻq.",
    "Пока нет недавней исследовательской активности.",
    "아직 최근 리서치 활동이 없습니다.",
  ],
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

  // Subpage metrics, tables, and actions
  "SESSION ACTIONS": ["SESSIYA AMALLARI", "ДЕЙСТВИЯ В СЕССИИ", "세션 작업 수"],
  "TRACKED ASSETS": ["KUZATILAYOTGAN AKTIVLAR", "ОТСЛЕЖИВАЕМЫЕ АКТИВЫ", "추적 자산 수"],
  "LAST ACTIVE MODULE": ["SOʻNGGI FAOL MODUL", "ПОСЛЕДНИЙ МОДУЛЬ", "최근 활성 모듈"],
  "DATA STREAM": ["MAʼLUMOT OQIMI", "ПОТОК ДАННЫХ", "데이터 스트림"],
  "45s auto-refresh active": [
    "45 soniyada avtomatik yangilanish faol",
    "Автообновление каждые 45 сек активно",
    "45초 자동 새로고침 활성화됨",
  ],
  "Live workspace audit log": [
    "Jonli ish maydoni audit jurnali",
    "Журнал действий в реальном времени",
    "실시간 워크스페이스 활동 로그",
  ],
  "Persisted in Watchlist": [
    "Kuzatuv roʻyxatida saqlangan",
    "Сохранено в списке наблюдения",
    "관심종목에 저장됨",
  ],
  "Activity Event": ["Faollik hodisasi", "Событие активности", "활동 이벤트"],
  "Details / Ticker": ["Tafsilot / Ticker", "Детали / Тикер", "상세 / 티커"],
  "Module & Time": ["Modul va vaqt", "Модуль и время", "모듈 및 시간"],
  Status: ["Holat", "Статус", "상태"],
  Removed: ["Oʻchirilgan", "Удалено", "삭제됨"],
  "Removed Asset from Watchlist": [
    "Aktiv kuzatuv roʻyxatidan oʻchirildi",
    "Актив удалён из списка наблюдения",
    "관심종목에서 자산을 삭제했습니다",
  ],
  "Added Asset to Watchlist": [
    "Aktiv kuzatuv roʻyxatiga qoʻshildi",
    "Актив добавлен в список наблюдения",
    "관심종목에 자산을 추가했습니다",
  ],
  "Save Note": ["Eslatmani saqlash", "Сохранить заметку", "메모 저장"],
  Save: ["Saqlash", "Сохранить", "저장"],
  Cancel: ["Bekor qilish", "Отмена", "취소"],
  Delete: ["Oʻchirish", "Удалить", "삭제"],
  Edit: ["Tahrirlash", "Редактировать", "수정"],
  Reset: ["Tiklash", "Сбросить", "초기화"],
  "All Screened Assets": ["Barcha aktivlar", "Все активы", "전체 스크리닝 종목"],
  "Session Gainers": ["Oʻsgan aktivlar", "Лидеры роста", "상승 종목"],
  "Session Decliners": ["Pasaygan aktivlar", "Лидеры падения", "하락 종목"],
  "TRACKED INSTRUMENTS": ["KUZATILAYOTGAN INSTRUMENTLAR", "ОТСЛЕЖИВАЕМЫЕ ИНСТРУМЕНТЫ", "추적 중인 종목 수"],
  "TOP PERFORMER": ["ENG YAXSHI NATIJA", "ЛИДЕР СЕССИИ", "최고 수익 종목"],
  "SESSION BREADTH": ["BOZOR KENGLIGI", "ШИРИНА РЫНКА", "시장 등락 비율"],
  "WEAKEST MOVER": ["ENG PAST NATIJA", "АУТСАЙДЕР СЕССИИ", "최저 수익 종목"],
  "Live Yahoo Finance feed": [
    "Jonli Yahoo Finance maʼlumot oqimi",
    "Лента данных Yahoo Finance в реальном времени",
    "실시간 Yahoo Finance 피드",
  ],
  "Advancing vs. total": [
    "Oʻsayotganlar va jami",
    "Растущие к общему числу",
    "상승 종목 / 전체",
  ],

  // Research, financial statements, and ratios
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

  // Budget planner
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
  Action: ["Amal", "Действие", "작업"],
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

  // Keep stock tickers and pure numbers/symbols untouched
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
        if (parentTag !== "SCRIPT" && parentTag !== "STYLE" && node.nodeValue) {
          const orig = (node as Text & { __orbOrig?: string }).__orbOrig ?? node.nodeValue;
          if (!(node as Text & { __orbOrig?: string }).__orbOrig) {
            (node as Text & { __orbOrig?: string }).__orbOrig = orig;
          }
          const nextVal = translateString(orig, locale);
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
