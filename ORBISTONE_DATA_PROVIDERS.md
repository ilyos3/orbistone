# ORBISTONE Live Financial Data Providers & Abstraction

## 1. Provider Categories & Evaluation Notes
- **Market Prices**: Finnhub, Financial Modeling Prep (FMP), Twelve Data, Alpha Vantage, Polygon/Massive, and official exchange feeds. Verify real-time vs. delayed feeds, rate limits, and redistribution/commercial licensing before commercial use.
- **Company Financial Statements**: Official national filings where available (e.g., SEC EDGAR for US filings, Companies House for UK, FSS DART Open API for South Korea), supplemented by FMP / Financial Datasets with explicit reporting periods, units, currency, and restatement indicators.
- **Foreign Exchange (FX)**: ECB / Frankfurter reference rates and licensed FX APIs. Clearly distinguish indicative/reference rates from executable trading prices.
- **Economic Data**: FRED, World Bank APIs, OECD, IMF, and official national statistics offices.
- **News**: Finnhub news, Marketaux, and licensed news feeds. Display short summaries/metadata with links to original publishers rather than reproducing full articles.
- **South Korean Market**: Korea Exchange (KRX) and FSS DART Open API require checking endpoint access, API keys/registration, and commercial use terms prior to production reliance.

## 2. Server-Side Provider Gateway Rules
- Keep API keys strictly server-side (`process.env`).
- Cache responses with explicit TTLs and attach `sourceName`, `dataOrigin` (`LIVE_API` | `DELAYED` | `DEMO` | `UNAVAILABLE`), `asOf`, and `cached` metadata.
- Never present demo or delayed figures as real-time live prices, and never invent live values when upstream feeds are unavailable.
