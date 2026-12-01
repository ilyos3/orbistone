"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";

type MainTab =
  | "markets"
  | "watchlist"
  | "charts"
  | "technical"
  | "news"
  | "analysis"
  | "calendar"
  | "screener"
  | "tools";

type IndexId =
  | "US500"
  | "GLOBAL"
  | "NDX100"
  | "US30"
  | "FTSE100"
  | "DAX40"
  | "CAC40"
  | "KOSPI200"
  | "NI225"
  | "HSI"
  | "TAIEX"
  | "NIFTY50"
  | "TSX60";

type Top10Country =
  | "United States"
  | "China"
  | "Japan"
  | "India"
  | "United Kingdom"
  | "France"
  | "Canada"
  | "South Korea"
  | "Germany"
  | "Taiwan";

type ToolSubTab =
  | "currency"
  | "pip"
  | "margin"
  | "profit"
  | "pivot"
  | "fibonacci"
  | "compound"
  | "position";

interface StockItem {
  id: string;
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  industry: string;
  indexes: IndexId[];
  price: number;
  change1d: number;
  change1w: number;
  change1m: number;
  rsi: number;
  weight: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CalendarRow {
  date: string;
  time: string;
  event: string;
  impact: "High" | "Medium";
  forecast: string;
  previous: string;
}

interface NewsRow {
  id: string;
  country: Top10Country;
  title: string;
  source: string;
  time: string;
  summary: string;
}

const INDEX_OPTIONS: { id: IndexId; label: string; region: string }[] = [
  { id: "US500", label: "US 500", region: "S&P 500" },
  { id: "GLOBAL", label: "Global Index", region: "Worldwide" },
  { id: "NDX100", label: "Nasdaq 100", region: "United States" },
  { id: "US30", label: "US 30", region: "United States" },
  { id: "FTSE100", label: "FTSE 100", region: "United Kingdom" },
  { id: "DAX40", label: "DAX", region: "Germany" },
  { id: "CAC40", label: "CAC 40", region: "France" },
  { id: "KOSPI200", label: "KOSPI 200", region: "South Korea" },
  { id: "NI225", label: "Nikkei 225", region: "Japan" },
  { id: "HSI", label: "Hang Seng", region: "China / HK" },
  { id: "TAIEX", label: "TAIEX", region: "Taiwan" },
  { id: "NIFTY50", label: "Nifty 50", region: "India" },
  { id: "TSX60", label: "S&P/TSX 60", region: "Canada" },
];

const TOP_10_COUNTRIES: Top10Country[] = [
  "United States",
  "China",
  "Japan",
  "India",
  "United Kingdom",
  "France",
  "Canada",
  "South Korea",
  "Germany",
  "Taiwan",
];

// Real S&P 500 tickers grouped by sector & industry
const REAL_SP500_STOCKS: {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  industry: string;
  price: number;
  change1d: number;
  weight: number;
}[] = [
  // TECHNOLOGY
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 157.07, change1d: 2.96, weight: 210 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 345.07, change1d: 6.41, weight: 78 },
  { symbol: "MU", tvSymbol: "NASDAQ:MU", name: "Micron Technology", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 134.83, change1d: 6.43, weight: 46 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "Advanced Micro Devices", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 165.15, change1d: 8.74, weight: 48 },
  { symbol: "INTC", tvSymbol: "NASDAQ:INTC", name: "Intel Corp", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 62.67, change1d: 5.86, weight: 28 },
  { symbol: "TXN", tvSymbol: "NASDAQ:TXN", name: "Texas Instruments", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 204.77, change1d: 3.63, weight: 26 },
  { symbol: "ADI", tvSymbol: "NASDAQ:ADI", name: "Analog Devices", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 269.25, change1d: 5.24, weight: 24 },
  { symbol: "QCOM", tvSymbol: "NASDAQ:QCOM", name: "QUALCOMM Inc", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 170.26, change1d: -0.28, weight: 24 },
  { symbol: "MRVL", tvSymbol: "NASDAQ:MRVL", name: "Marvell Technology", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 114.21, change1d: 6.4, weight: 18 },
  { symbol: "NXPI", tvSymbol: "NASDAQ:NXPI", name: "NXP Semiconductors", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 238.15, change1d: 4.12, weight: 16 },
  { symbol: "ON", tvSymbol: "NASDAQ:ON", name: "ON Semiconductor", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 72.09, change1d: 5.56, weight: 13 },
  { symbol: "MCHP", tvSymbol: "NASDAQ:MCHP", name: "Microchip Tech", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 64.33, change1d: 3.87, weight: 12 },
  { symbol: "SWKS", tvSymbol: "NASDAQ:SWKS", name: "Skyworks Solutions", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", price: 84.86, change1d: -0.3, weight: 10 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc", sector: "TECHNOLOGY", industry: "CONSUMER ELECTRONICS", price: 236.4, change1d: -0.89, weight: 195 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 442.1, change1d: -2.15, weight: 185 },
  { symbol: "ORCL", tvSymbol: "NYSE:ORCL", name: "Oracle Corp", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 188.4, change1d: -0.84, weight: 46 },
  { symbol: "PLTR", tvSymbol: "NASDAQ:PLTR", name: "Palantir Technologies", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 66.8, change1d: 8.21, weight: 38 },
  { symbol: "PANW", tvSymbol: "NASDAQ:PANW", name: "Palo Alto Networks", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 194.2, change1d: -1.34, weight: 28 },
  { symbol: "CRWD", tvSymbol: "NASDAQ:CRWD", name: "CrowdStrike", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 362.1, change1d: -1.02, weight: 24 },
  { symbol: "FTNT", tvSymbol: "NASDAQ:FTNT", name: "Fortinet Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 96.4, change1d: 1.12, weight: 18 },
  { symbol: "SNPS", tvSymbol: "NASDAQ:SNPS", name: "Synopsys Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 548.2, change1d: 0.85, weight: 16 },
  { symbol: "CDNS", tvSymbol: "NASDAQ:CDNS", name: "Cadence Design", sector: "TECHNOLOGY", industry: "SOFTWARE - INFRASTRUCTURE", price: 312.5, change1d: 0.64, weight: 16 },
  { symbol: "CRM", tvSymbol: "NYSE:CRM", name: "Salesforce Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 328.5, change1d: 1.45, weight: 34 },
  { symbol: "NOW", tvSymbol: "NYSE:NOW", name: "ServiceNow Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 1042.0, change1d: -0.62, weight: 28 },
  { symbol: "UBER", tvSymbol: "NYSE:UBER", name: "Uber Technologies", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 74.2, change1d: 0.91, weight: 24 },
  { symbol: "ADBE", tvSymbol: "NASDAQ:ADBE", name: "Adobe Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 518.2, change1d: -1.42, weight: 26 },
  { symbol: "INTU", tvSymbol: "NASDAQ:INTU", name: "Intuit Inc", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 642.0, change1d: -0.78, weight: 22 },
  { symbol: "ADP", tvSymbol: "NASDAQ:ADP", name: "Automatic Data", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", price: 298.4, change1d: 0.44, weight: 18 },
  { symbol: "ANET", tvSymbol: "NYSE:ANET", name: "Arista Networks", sector: "TECHNOLOGY", industry: "COMPUTER HARDWARE", price: 412.6, change1d: 6.0, weight: 24 },
  { symbol: "DELL", tvSymbol: "NYSE:DELL", name: "Dell Technologies", sector: "TECHNOLOGY", industry: "COMPUTER HARDWARE", price: 138.2, change1d: 7.48, weight: 18 },
  { symbol: "STX", tvSymbol: "NASDAQ:STX", name: "Seagate Tech", sector: "TECHNOLOGY", industry: "COMPUTER HARDWARE", price: 104.5, change1d: 4.12, weight: 14 },
  { symbol: "WDC", tvSymbol: "NASDAQ:WDC", name: "Western Digital", sector: "TECHNOLOGY", industry: "COMPUTER HARDWARE", price: 68.4, change1d: 3.85, weight: 13 },
  { symbol: "HPQ", tvSymbol: "NYSE:HPQ", name: "HP Inc", sector: "TECHNOLOGY", industry: "COMPUTER HARDWARE", price: 36.8, change1d: 0.55, weight: 11 },
  { symbol: "AMAT", tvSymbol: "NASDAQ:AMAT", name: "Applied Materials", sector: "TECHNOLOGY", industry: "SEMICONDUCTOR EQUIP", price: 188.4, change1d: 2.75, weight: 24 },
  { symbol: "LRCX", tvSymbol: "NASDAQ:LRCX", name: "Lam Research", sector: "TECHNOLOGY", industry: "SEMICONDUCTOR EQUIP", price: 82.6, change1d: 4.8, weight: 20 },
  { symbol: "KLAC", tvSymbol: "NASDAQ:KLAC", name: "KLA Corp", sector: "TECHNOLOGY", industry: "SEMICONDUCTOR EQUIP", price: 684.0, change1d: 5.07, weight: 18 },
  { symbol: "CSCO", tvSymbol: "NASDAQ:CSCO", name: "Cisco Systems", sector: "TECHNOLOGY", industry: "COMMUNICATION EQUIP", price: 58.9, change1d: 3.57, weight: 28 },
  { symbol: "MSI", tvSymbol: "NYSE:MSI", name: "Motorola Solutions", sector: "TECHNOLOGY", industry: "COMMUNICATION EQUIP", price: 482.0, change1d: 0.48, weight: 14 },
  { symbol: "IBM", tvSymbol: "NYSE:IBM", name: "IBM Corp", sector: "TECHNOLOGY", industry: "IT SERVICES", price: 224.1, change1d: 0.02, weight: 24 },
  { symbol: "ACN", tvSymbol: "NYSE:ACN", name: "Accenture plc", sector: "TECHNOLOGY", industry: "IT SERVICES", price: 356.2, change1d: -4.79, weight: 22 },
  { symbol: "APH", tvSymbol: "NYSE:APH", name: "Amphenol Corp", sector: "TECHNOLOGY", industry: "ELECTRONIC COMPONENTS", price: 74.5, change1d: 6.75, weight: 18 },
  { symbol: "GLW", tvSymbol: "NYSE:GLW", name: "Corning Inc", sector: "TECHNOLOGY", industry: "ELECTRONIC COMPONENTS", price: 49.8, change1d: 2.14, weight: 12 },

  // FINANCIAL
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "FINANCIAL", industry: "BANKS - DIVERSIFIED", price: 246.7, change1d: 0.57, weight: 86 },
  { symbol: "BAC", tvSymbol: "NYSE:BAC", name: "Bank of America", sector: "FINANCIAL", industry: "BANKS - DIVERSIFIED", price: 46.8, change1d: 0.09, weight: 46 },
  { symbol: "WFC", tvSymbol: "NYSE:WFC", name: "Wells Fargo", sector: "FINANCIAL", industry: "BANKS - DIVERSIFIED", price: 74.2, change1d: 0.35, weight: 38 },
  { symbol: "C", tvSymbol: "NYSE:C", name: "Citigroup Inc", sector: "FINANCIAL", industry: "BANKS - DIVERSIFIED", price: 71.4, change1d: 1.12, weight: 26 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc", sector: "FINANCIAL", industry: "CREDIT SERVICES", price: 312.4, change1d: -0.66, weight: 74 },
  { symbol: "MA", tvSymbol: "NYSE:MA", name: "Mastercard Inc", sector: "FINANCIAL", industry: "CREDIT SERVICES", price: 528.0, change1d: -0.04, weight: 62 },
  { symbol: "AXP", tvSymbol: "NYSE:AXP", name: "American Express", sector: "FINANCIAL", industry: "CREDIT SERVICES", price: 298.6, change1d: -0.22, weight: 32 },
  { symbol: "COF", tvSymbol: "NYSE:COF", name: "Capital One", sector: "FINANCIAL", industry: "CREDIT SERVICES", price: 188.4, change1d: 0.41, weight: 18 },
  { symbol: "BRK-B", tvSymbol: "NYSE:BRK.B", name: "Berkshire Hathaway", sector: "FINANCIAL", industry: "INSURANCE - DIVERSIFIED", price: 478.2, change1d: 0.28, weight: 88 },
  { symbol: "PGR", tvSymbol: "NYSE:PGR", name: "Progressive Corp", sector: "FINANCIAL", industry: "INSURANCE - DIVERSIFIED", price: 256.4, change1d: -0.82, weight: 24 },
  { symbol: "CB", tvSymbol: "NYSE:CB", name: "Chubb Limited", sector: "FINANCIAL", industry: "INSURANCE - DIVERSIFIED", price: 284.1, change1d: -1.03, weight: 22 },
  { symbol: "TRV", tvSymbol: "NYSE:TRV", name: "Travelers Cos", sector: "FINANCIAL", industry: "INSURANCE - DIVERSIFIED", price: 258.0, change1d: -0.54, weight: 16 },
  { symbol: "ALL", tvSymbol: "NYSE:ALL", name: "Allstate Corp", sector: "FINANCIAL", industry: "INSURANCE - DIVERSIFIED", price: 198.2, change1d: -0.41, weight: 14 },
  { symbol: "MS", tvSymbol: "NYSE:MS", name: "Morgan Stanley", sector: "FINANCIAL", industry: "CAPITAL MARKETS", price: 132.4, change1d: 1.87, weight: 32 },
  { symbol: "GS", tvSymbol: "NYSE:GS", name: "Goldman Sachs", sector: "FINANCIAL", industry: "CAPITAL MARKETS", price: 598.0, change1d: 2.18, weight: 32 },
  { symbol: "SCHW", tvSymbol: "NYSE:SCHW", name: "Charles Schwab", sector: "FINANCIAL", industry: "CAPITAL MARKETS", price: 82.4, change1d: 0.76, weight: 22 },
  { symbol: "BLK", tvSymbol: "NYSE:BLK", name: "BlackRock Inc", sector: "FINANCIAL", industry: "ASSET MANAGEMENT", price: 1042.0, change1d: 0.4, weight: 26 },
  { symbol: "BX", tvSymbol: "NYSE:BX", name: "Blackstone Inc", sector: "FINANCIAL", industry: "ASSET MANAGEMENT", price: 186.4, change1d: -0.76, weight: 24 },
  { symbol: "KKR", tvSymbol: "NYSE:KKR", name: "KKR & Co", sector: "FINANCIAL", industry: "ASSET MANAGEMENT", price: 158.2, change1d: 0.92, weight: 18 },
  { symbol: "SPGI", tvSymbol: "NYSE:SPGI", name: "S&P Global", sector: "FINANCIAL", industry: "FINANCIAL DATA", price: 512.0, change1d: -0.45, weight: 24 },
  { symbol: "MCO", tvSymbol: "NYSE:MCO", name: "Moody's Corp", sector: "FINANCIAL", industry: "FINANCIAL DATA", price: 484.2, change1d: -0.32, weight: 18 },
  { symbol: "NDAQ", tvSymbol: "NASDAQ:NDAQ", name: "Nasdaq Inc", sector: "FINANCIAL", industry: "FINANCIAL DATA", price: 81.2, change1d: 0.18, weight: 14 },

  // HEALTHCARE
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 812.0, change1d: -0.82, weight: 92 },
  { symbol: "JNJ", tvSymbol: "NYSE:JNJ", name: "Johnson & Johnson", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 156.4, change1d: -1.5, weight: 62 },
  { symbol: "ABBV", tvSymbol: "NYSE:ABBV", name: "AbbVie Inc", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 194.2, change1d: -2.19, weight: 46 },
  { symbol: "MRK", tvSymbol: "NYSE:MRK", name: "Merck & Co", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 104.8, change1d: -0.92, weight: 36 },
  { symbol: "AMGN", tvSymbol: "NASDAQ:AMGN", name: "Amgen Inc", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 284.6, change1d: -0.09, weight: 28 },
  { symbol: "PFE", tvSymbol: "NYSE:PFE", name: "Pfizer Inc", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 26.4, change1d: -1.14, weight: 26 },
  { symbol: "GILD", tvSymbol: "NASDAQ:GILD", name: "Gilead Sciences", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 92.4, change1d: -0.41, weight: 22 },
  { symbol: "BMY", tvSymbol: "NYSE:BMY", name: "Bristol-Myers", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", price: 58.2, change1d: -0.82, weight: 20 },
  { symbol: "TMO", tvSymbol: "NYSE:TMO", name: "Thermo Fisher", sector: "HEALTHCARE", industry: "DIAGNOSTICS & RESEARCH", price: 542.0, change1d: -1.18, weight: 34 },
  { symbol: "DHR", tvSymbol: "NYSE:DHR", name: "Danaher Corp", sector: "HEALTHCARE", industry: "DIAGNOSTICS & RESEARCH", price: 242.8, change1d: -0.85, weight: 26 },
  { symbol: "ABT", tvSymbol: "NYSE:ABT", name: "Abbott Labs", sector: "HEALTHCARE", industry: "MEDICAL DEVICES", price: 116.4, change1d: -1.35, weight: 32 },
  { symbol: "SYK", tvSymbol: "NYSE:SYK", name: "Stryker Corp", sector: "HEALTHCARE", industry: "MEDICAL DEVICES", price: 388.0, change1d: -0.74, weight: 24 },
  { symbol: "ISRG", tvSymbol: "NASDAQ:ISRG", name: "Intuitive Surgical", sector: "HEALTHCARE", industry: "MEDICAL INSTRUMENTS", price: 542.5, change1d: 0.42, weight: 28 },
  { symbol: "BSX", tvSymbol: "NYSE:BSX", name: "Boston Scientific", sector: "HEALTHCARE", industry: "MEDICAL DEVICES", price: 91.2, change1d: -0.38, weight: 22 },
  { symbol: "MDT", tvSymbol: "NYSE:MDT", name: "Medtronic plc", sector: "HEALTHCARE", industry: "MEDICAL DEVICES", price: 86.4, change1d: -0.64, weight: 20 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth Group", sector: "HEALTHCARE", industry: "HEALTHCARE PLANS", price: 589.1, change1d: -1.19, weight: 54 },
  { symbol: "ELV", tvSymbol: "NYSE:ELV", name: "Elevance Health", sector: "HEALTHCARE", industry: "HEALTHCARE PLANS", price: 412.0, change1d: -0.95, weight: 20 },
  { symbol: "CVS", tvSymbol: "NYSE:CVS", name: "CVS Health", sector: "HEALTHCARE", industry: "HEALTHCARE PLANS", price: 58.4, change1d: -1.42, weight: 18 },
  { symbol: "CI", tvSymbol: "NYSE:CI", name: "The Cigna Group", sector: "HEALTHCARE", industry: "HEALTHCARE PLANS", price: 328.4, change1d: -0.68, weight: 18 },
  { symbol: "VRTX", tvSymbol: "NASDAQ:VRTX", name: "Vertex Pharma", sector: "HEALTHCARE", industry: "BIOTECHNOLOGY", price: 468.2, change1d: -0.52, weight: 22 },
  { symbol: "REGN", tvSymbol: "NASDAQ:REGN", name: "Regeneron", sector: "HEALTHCARE", industry: "BIOTECHNOLOGY", price: 782.0, change1d: -1.1, weight: 18 },

  // CONSUMER CYCLICAL
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc", sector: "CONSUMER CYCLICAL", industry: "INTERNET RETAIL", price: 214.8, change1d: 0.77, weight: 145 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc", sector: "CONSUMER CYCLICAL", industry: "AUTO MANUFACTURERS", price: 342.9, change1d: 1.92, weight: 105 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot", sector: "CONSUMER CYCLICAL", industry: "HOME IMPROVEMENT", price: 416.5, change1d: 0.26, weight: 46 },
  { symbol: "LOW", tvSymbol: "NYSE:LOW", name: "Lowe's Cos", sector: "CONSUMER CYCLICAL", industry: "HOME IMPROVEMENT", price: 268.4, change1d: 0.14, weight: 24 },
  { symbol: "MCD", tvSymbol: "NYSE:MCD", name: "McDonald's Corp", sector: "CONSUMER CYCLICAL", industry: "RESTAURANTS", price: 294.2, change1d: -0.84, weight: 32 },
  { symbol: "SBUX", tvSymbol: "NASDAQ:SBUX", name: "Starbucks Corp", sector: "CONSUMER CYCLICAL", industry: "RESTAURANTS", price: 98.4, change1d: -0.62, weight: 20 },
  { symbol: "TJX", tvSymbol: "NYSE:TJX", name: "TJX Companies", sector: "CONSUMER CYCLICAL", industry: "APPAREL RETAIL", price: 122.4, change1d: -1.53, weight: 24 },
  { symbol: "NKE", tvSymbol: "NYSE:NKE", name: "NIKE Inc", sector: "CONSUMER CYCLICAL", industry: "FOOTWEAR & ACCESSORIES", price: 78.4, change1d: -0.92, weight: 20 },
  { symbol: "BKNG", tvSymbol: "NASDAQ:BKNG", name: "Booking Holdings", sector: "CONSUMER CYCLICAL", industry: "TRAVEL SERVICES", price: 5120.0, change1d: 0.88, weight: 26 },
  { symbol: "ABNB", tvSymbol: "NASDAQ:ABNB", name: "Airbnb Inc", sector: "CONSUMER CYCLICAL", industry: "TRAVEL SERVICES", price: 138.4, change1d: 1.15, weight: 16 },
  { symbol: "RCL", tvSymbol: "NYSE:RCL", name: "Royal Caribbean", sector: "CONSUMER CYCLICAL", industry: "TRAVEL SERVICES", price: 242.0, change1d: 2.34, weight: 14 },
  { symbol: "ORLY", tvSymbol: "NASDAQ:ORLY", name: "O'Reilly Auto", sector: "CONSUMER CYCLICAL", industry: "AUTO PARTS", price: 1214.0, change1d: 0.35, weight: 16 },
  { symbol: "AZO", tvSymbol: "NYSE:AZO", name: "AutoZone Inc", sector: "CONSUMER CYCLICAL", industry: "AUTO PARTS", price: 3240.0, change1d: 0.28, weight: 14 },

  // COMMUNICATION SERVICES
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc", sector: "COMMUNICATION SERVICES", industry: "INTERNET CONTENT", price: 182.5, change1d: 1.49, weight: 135 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "COMMUNICATION SERVICES", industry: "INTERNET CONTENT", price: 598.3, change1d: 2.61, weight: 105 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix Inc", sector: "COMMUNICATION SERVICES", industry: "ENTERTAINMENT", price: 892.0, change1d: -0.89, weight: 42 },
  { symbol: "DIS", tvSymbol: "NYSE:DIS", name: "Walt Disney", sector: "COMMUNICATION SERVICES", industry: "ENTERTAINMENT", price: 114.6, change1d: 2.24, weight: 30 },
  { symbol: "TMUS", tvSymbol: "NASDAQ:TMUS", name: "T-Mobile US", sector: "COMMUNICATION SERVICES", industry: "TELECOM SERVICES", price: 242.8, change1d: 0.35, weight: 32 },
  { symbol: "VZ", tvSymbol: "NYSE:VZ", name: "Verizon", sector: "COMMUNICATION SERVICES", industry: "TELECOM SERVICES", price: 43.2, change1d: -1.09, weight: 24 },
  { symbol: "T", tvSymbol: "NYSE:T", name: "AT&T Inc", sector: "COMMUNICATION SERVICES", industry: "TELECOM SERVICES", price: 22.8, change1d: -1.72, weight: 22 },
  { symbol: "CMCSA", tvSymbol: "NASDAQ:CMCSA", name: "Comcast Corp", sector: "COMMUNICATION SERVICES", industry: "TELECOM SERVICES", price: 42.4, change1d: -0.64, weight: 20 },

  // CONSUMER DEFENSIVE
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart Inc", sector: "CONSUMER DEFENSIVE", industry: "DISCOUNT STORES", price: 91.4, change1d: -2.12, weight: 78 },
  { symbol: "COST", tvSymbol: "NASDAQ:COST", name: "Costco Wholesale", sector: "CONSUMER DEFENSIVE", industry: "DISCOUNT STORES", price: 948.2, change1d: -0.33, weight: 56 },
  { symbol: "TGT", tvSymbol: "NYSE:TGT", name: "Target Corp", sector: "CONSUMER DEFENSIVE", industry: "DISCOUNT STORES", price: 132.4, change1d: -1.15, weight: 16 },
  { symbol: "PG", tvSymbol: "NYSE:PG", name: "Procter & Gamble", sector: "CONSUMER DEFENSIVE", industry: "HOUSEHOLD PRODUCTS", price: 168.9, change1d: -0.73, weight: 52 },
  { symbol: "CL", tvSymbol: "NYSE:CL", name: "Colgate-Palmolive", sector: "CONSUMER DEFENSIVE", industry: "HOUSEHOLD PRODUCTS", price: 94.8, change1d: -0.45, weight: 16 },
  { symbol: "KO", tvSymbol: "NYSE:KO", name: "Coca-Cola Co", sector: "CONSUMER DEFENSIVE", industry: "BEVERAGES", price: 64.2, change1d: -1.99, weight: 42 },
  { symbol: "PEP", tvSymbol: "NASDAQ:PEP", name: "PepsiCo Inc", sector: "CONSUMER DEFENSIVE", industry: "BEVERAGES", price: 162.4, change1d: -1.07, weight: 34 },
  { symbol: "MNST", tvSymbol: "NASDAQ:MNST", name: "Monster Beverage", sector: "CONSUMER DEFENSIVE", industry: "BEVERAGES", price: 54.2, change1d: -0.38, weight: 14 },
  { symbol: "PM", tvSymbol: "NYSE:PM", name: "Philip Morris", sector: "CONSUMER DEFENSIVE", industry: "TOBACCO", price: 128.4, change1d: -1.61, weight: 28 },
  { symbol: "MO", tvSymbol: "NYSE:MO", name: "Altria Group", sector: "CONSUMER DEFENSIVE", industry: "TOBACCO", price: 56.2, change1d: -0.42, weight: 18 },
  { symbol: "MDLZ", tvSymbol: "NASDAQ:MDLZ", name: "Mondelez Intl", sector: "CONSUMER DEFENSIVE", industry: "CONFECTIONERS", price: 64.8, change1d: -1.24, weight: 18 },

  // INDUSTRIALS
  { symbol: "GE", tvSymbol: "NYSE:GE", name: "GE Aerospace", sector: "INDUSTRIALS", industry: "AEROSPACE & DEFENSE", price: 184.2, change1d: 1.5, weight: 38 },
  { symbol: "RTX", tvSymbol: "NYSE:RTX", name: "RTX Corp", sector: "INDUSTRIALS", industry: "AEROSPACE & DEFENSE", price: 122.4, change1d: 1.27, weight: 30 },
  { symbol: "LMT", tvSymbol: "NYSE:LMT", name: "Lockheed Martin", sector: "INDUSTRIALS", industry: "AEROSPACE & DEFENSE", price: 528.0, change1d: -0.64, weight: 24 },
  { symbol: "BA", tvSymbol: "NYSE:BA", name: "Boeing Co", sector: "INDUSTRIALS", industry: "AEROSPACE & DEFENSE", price: 158.4, change1d: 1.18, weight: 22 },
  { symbol: "GD", tvSymbol: "NYSE:GD", name: "General Dynamics", sector: "INDUSTRIALS", industry: "AEROSPACE & DEFENSE", price: 284.0, change1d: 0.42, weight: 18 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar Inc", sector: "INDUSTRIALS", industry: "FARM & HEAVY MACHINERY", price: 398.7, change1d: 2.45, weight: 34 },
  { symbol: "DE", tvSymbol: "NYSE:DE", name: "Deere & Co", sector: "INDUSTRIALS", industry: "FARM & HEAVY MACHINERY", price: 448.2, change1d: 0.88, weight: 24 },
  { symbol: "UNP", tvSymbol: "NYSE:UNP", name: "Union Pacific", sector: "INDUSTRIALS", industry: "RAILROADS", price: 242.6, change1d: 1.55, weight: 26 },
  { symbol: "CSX", tvSymbol: "NASDAQ:CSX", name: "CSX Corp", sector: "INDUSTRIALS", industry: "RAILROADS", price: 35.8, change1d: 0.92, weight: 16 },
  { symbol: "NSC", tvSymbol: "NYSE:NSC", name: "Norfolk Southern", sector: "INDUSTRIALS", industry: "RAILROADS", price: 254.0, change1d: 0.74, weight: 14 },
  { symbol: "GEV", tvSymbol: "NYSE:GEV", name: "GE Vernova", sector: "INDUSTRIALS", industry: "SPECIALTY INDUSTRIAL", price: 334.0, change1d: 3.43, weight: 26 },
  { symbol: "ETN", tvSymbol: "NYSE:ETN", name: "Eaton Corp", sector: "INDUSTRIALS", industry: "SPECIALTY INDUSTRIAL", price: 368.4, change1d: 2.12, weight: 26 },
  { symbol: "HON", tvSymbol: "NASDAQ:HON", name: "Honeywell Intl", sector: "INDUSTRIALS", industry: "SPECIALTY INDUSTRIAL", price: 228.4, change1d: 0.48, weight: 24 },
  { symbol: "TT", tvSymbol: "NYSE:TT", name: "Trane Technologies", sector: "INDUSTRIALS", industry: "BUILDING PRODUCTS", price: 412.0, change1d: 1.84, weight: 20 },

  // ENERGY
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil", sector: "ENERGY", industry: "OIL & GAS INTEGRATED", price: 121.6, change1d: 0.61, weight: 62 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron Corp", sector: "ENERGY", industry: "OIL & GAS INTEGRATED", price: 162.4, change1d: -0.84, weight: 42 },
  { symbol: "COP", tvSymbol: "NYSE:COP", name: "ConocoPhillips", sector: "ENERGY", industry: "OIL & GAS E&P", price: 108.4, change1d: 1.24, weight: 24 },
  { symbol: "EOG", tvSymbol: "NYSE:EOG", name: "EOG Resources", sector: "ENERGY", industry: "OIL & GAS E&P", price: 132.8, change1d: 0.95, weight: 16 },
  { symbol: "SLB", tvSymbol: "NYSE:SLB", name: "SLB", sector: "ENERGY", industry: "OIL & GAS EQUIPMENT", price: 44.2, change1d: 1.48, weight: 16 },
  { symbol: "MPC", tvSymbol: "NYSE:MPC", name: "Marathon Petroleum", sector: "ENERGY", industry: "OIL & GAS REFINING", price: 158.6, change1d: 0.72, weight: 14 },
  { symbol: "PSX", tvSymbol: "NYSE:PSX", name: "Phillips 66", sector: "ENERGY", industry: "OIL & GAS REFINING", price: 132.4, change1d: 0.44, weight: 13 },

  // UTILITIES
  { symbol: "NEE", tvSymbol: "NYSE:NEE", name: "NextEra Energy", sector: "UTILITIES", industry: "UTILITIES - REGULATED", price: 78.4, change1d: 0.63, weight: 26 },
  { symbol: "SO", tvSymbol: "NYSE:SO", name: "Southern Co", sector: "UTILITIES", industry: "UTILITIES - REGULATED", price: 88.2, change1d: -0.24, weight: 18 },
  { symbol: "DUK", tvSymbol: "NYSE:DUK", name: "Duke Energy", sector: "UTILITIES", industry: "UTILITIES - REGULATED", price: 114.6, change1d: -0.18, weight: 16 },
  { symbol: "CEG", tvSymbol: "NASDAQ:CEG", name: "Constellation Energy", sector: "UTILITIES", industry: "UTILITIES - INDEPENDENT", price: 256.4, change1d: 2.84, weight: 18 },
  { symbol: "VST", tvSymbol: "NYSE:VST", name: "Vistra Corp", sector: "UTILITIES", industry: "UTILITIES - INDEPENDENT", price: 158.2, change1d: 3.12, weight: 14 },

  // REAL ESTATE
  { symbol: "PLD", tvSymbol: "NYSE:PLD", name: "Prologis Inc", sector: "REAL ESTATE", industry: "REIT - INDUSTRIAL", price: 112.4, change1d: 0.54, weight: 22 },
  { symbol: "AMT", tvSymbol: "NYSE:AMT", name: "American Tower", sector: "REAL ESTATE", industry: "REIT - SPECIALTY", price: 204.6, change1d: -0.32, weight: 18 },
  { symbol: "EQIX", tvSymbol: "NASDAQ:EQIX", name: "Equinix Inc", sector: "REAL ESTATE", industry: "REIT - SPECIALTY", price: 942.0, change1d: 0.78, weight: 18 },
  { symbol: "SPG", tvSymbol: "NYSE:SPG", name: "Simon Property", sector: "REAL ESTATE", industry: "REIT - RETAIL", price: 178.4, change1d: -0.64, weight: 14 },

  // BASIC MATERIALS
  { symbol: "LIN", tvSymbol: "NYSE:LIN", name: "Linde plc", sector: "BASIC MATERIALS", industry: "SPECIALTY CHEMICALS", price: 468.2, change1d: 0.68, weight: 28 },
  { symbol: "SHW", tvSymbol: "NYSE:SHW", name: "Sherwin-Williams", sector: "BASIC MATERIALS", industry: "SPECIALTY CHEMICALS", price: 388.4, change1d: 0.42, weight: 18 },
  { symbol: "ECL", tvSymbol: "NYSE:ECL", name: "Ecolab Inc", sector: "BASIC MATERIALS", industry: "SPECIALTY CHEMICALS", price: 252.6, change1d: -0.28, weight: 14 },
  { symbol: "NEM", tvSymbol: "NYSE:NEM", name: "Newmont Corp", sector: "BASIC MATERIALS", industry: "GOLD", price: 44.2, change1d: 1.45, weight: 13 },
  { symbol: "FCX", tvSymbol: "NYSE:FCX", name: "Freeport-McMoRan", sector: "BASIC MATERIALS", industry: "COPPER", price: 45.8, change1d: 1.82, weight: 14 },
];

// Additional real S&P tickers so small tiles show genuine stock symbols
const EXTRA_REAL_TICKERS: [string, string, string][] = [
  ["ACGL", "FINANCIAL", "INSURANCE"],
  ["AIG", "FINANCIAL", "INSURANCE"],
  ["AJG", "FINANCIAL", "INSURANCE"],
  ["AMP", "FINANCIAL", "ASSET MANAGEMENT"],
  ["AON", "FINANCIAL", "INSURANCE"],
  ["APO", "FINANCIAL", "ASSET MANAGEMENT"],
  ["BK", "FINANCIAL", "ASSET MANAGEMENT"],
  ["FITB", "FINANCIAL", "BANKS - REGIONAL"],
  ["HBAN", "FINANCIAL", "BANKS - REGIONAL"],
  ["ICE", "FINANCIAL", "FINANCIAL DATA"],
  ["KEY", "FINANCIAL", "BANKS - REGIONAL"],
  ["MET", "FINANCIAL", "INSURANCE"],
  ["MMC", "FINANCIAL", "INSURANCE"],
  ["MTB", "FINANCIAL", "BANKS - REGIONAL"],
  ["PNC", "FINANCIAL", "BANKS - REGIONAL"],
  ["PRU", "FINANCIAL", "INSURANCE"],
  ["RF", "FINANCIAL", "BANKS - REGIONAL"],
  ["STT", "FINANCIAL", "ASSET MANAGEMENT"],
  ["TFC", "FINANCIAL", "BANKS - REGIONAL"],
  ["USB", "FINANCIAL", "BANKS - REGIONAL"],
  ["A", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["ALGN", "HEALTHCARE", "MEDICAL INSTRUMENTS"],
  ["BAX", "HEALTHCARE", "MEDICAL INSTRUMENTS"],
  ["BDX", "HEALTHCARE", "MEDICAL INSTRUMENTS"],
  ["BIIB", "HEALTHCARE", "BIOTECHNOLOGY"],
  ["CAH", "HEALTHCARE", "MEDICAL DISTRIBUTION"],
  ["CNC", "HEALTHCARE", "HEALTHCARE PLANS"],
  ["COR", "HEALTHCARE", "MEDICAL DISTRIBUTION"],
  ["DXCM", "HEALTHCARE", "MEDICAL DEVICES"],
  ["EW", "HEALTHCARE", "MEDICAL DEVICES"],
  ["GEHC", "HEALTHCARE", "MEDICAL DEVICES"],
  ["HCA", "HEALTHCARE", "MEDICAL CARE"],
  ["HOLX", "HEALTHCARE", "MEDICAL INSTRUMENTS"],
  ["HUM", "HEALTHCARE", "HEALTHCARE PLANS"],
  ["IDXX", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["IQV", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["LH", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["MCK", "HEALTHCARE", "MEDICAL DISTRIBUTION"],
  ["MOH", "HEALTHCARE", "HEALTHCARE PLANS"],
  ["MTD", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["RMD", "HEALTHCARE", "MEDICAL INSTRUMENTS"],
  ["STE", "HEALTHCARE", "MEDICAL DEVICES"],
  ["WAT", "HEALTHCARE", "DIAGNOSTICS & RESEARCH"],
  ["ZBH", "HEALTHCARE", "MEDICAL DEVICES"],
  ["ZTS", "HEALTHCARE", "DRUG MANUFACTURERS"],
  ["ADSK", "TECHNOLOGY", "SOFTWARE - APPLICATION"],
  ["AKAM", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE"],
  ["ANSS", "TECHNOLOGY", "SOFTWARE - APPLICATION"],
  ["APH", "TECHNOLOGY", "ELECTRONIC COMPONENTS"],
  ["CDW", "TECHNOLOGY", "IT SERVICES"],
  ["CTSH", "TECHNOLOGY", "IT SERVICES"],
  ["ENPH", "TECHNOLOGY", "SOLAR"],
  ["EPAM", "TECHNOLOGY", "IT SERVICES"],
  ["FFIV", "TECHNOLOGY", "COMMUNICATION EQUIP"],
  ["FSLR", "TECHNOLOGY", "SOLAR"],
  ["FTV", "TECHNOLOGY", "SCIENTIFIC INSTRUMENTS"],
  ["GDDY", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE"],
  ["GEN", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE"],
  ["GRMN", "TECHNOLOGY", "SCIENTIFIC INSTRUMENTS"],
  ["HPE", "TECHNOLOGY", "COMMUNICATION EQUIP"],
  ["IT", "TECHNOLOGY", "IT SERVICES"],
  ["KEYS", "TECHNOLOGY", "SCIENTIFIC INSTRUMENTS"],
  ["MPWR", "TECHNOLOGY", "SEMICONDUCTORS"],
  ["MSI", "TECHNOLOGY", "COMMUNICATION EQUIP"],
  ["NTAP", "TECHNOLOGY", "COMPUTER HARDWARE"],
  ["PTC", "TECHNOLOGY", "SOFTWARE - APPLICATION"],
  ["ROP", "TECHNOLOGY", "SOFTWARE - APPLICATION"],
  ["SMCI", "TECHNOLOGY", "COMPUTER HARDWARE"],
  ["TEL", "TECHNOLOGY", "ELECTRONIC COMPONENTS"],
  ["TER", "TECHNOLOGY", "SEMICONDUCTOR EQUIP"],
  ["TRMB", "TECHNOLOGY", "SCIENTIFIC INSTRUMENTS"],
  ["TYL", "TECHNOLOGY", "SOFTWARE - APPLICATION"],
  ["VRSN", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE"],
  ["ZBRA", "TECHNOLOGY", "COMMUNICATION EQUIP"],
  ["APTV", "CONSUMER CYCLICAL", "AUTO PARTS"],
  ["BBY", "CONSUMER CYCLICAL", "SPECIALTY RETAIL"],
  ["CCL", "CONSUMER CYCLICAL", "TRAVEL SERVICES"],
  ["CMG", "CONSUMER CYCLICAL", "RESTAURANTS"],
  ["DHI", "CONSUMER CYCLICAL", "RESIDENTIAL CONSTRUCTION"],
  ["DRI", "CONSUMER CYCLICAL", "RESTAURANTS"],
  ["EBAY", "CONSUMER CYCLICAL", "INTERNET RETAIL"],
  ["EXPE", "CONSUMER CYCLICAL", "TRAVEL SERVICES"],
  ["F", "CONSUMER CYCLICAL", "AUTO MANUFACTURERS"],
  ["GM", "CONSUMER CYCLICAL", "AUTO MANUFACTURERS"],
  ["GPC", "CONSUMER CYCLICAL", "AUTO PARTS"],
  ["HLT", "CONSUMER CYCLICAL", "LODGING"],
  ["LEN", "CONSUMER CYCLICAL", "RESIDENTIAL CONSTRUCTION"],
  ["LULU", "CONSUMER CYCLICAL", "APPAREL RETAIL"],
  ["LVS", "CONSUMER CYCLICAL", "RESORTS & CASINOS"],
  ["MAR", "CONSUMER CYCLICAL", "LODGING"],
  ["MGM", "CONSUMER CYCLICAL", "RESORTS & CASINOS"],
  ["NVR", "CONSUMER CYCLICAL", "RESIDENTIAL CONSTRUCTION"],
  ["PHM", "CONSUMER CYCLICAL", "RESIDENTIAL CONSTRUCTION"],
  ["ROST", "CONSUMER CYCLICAL", "APPAREL RETAIL"],
  ["TSCO", "CONSUMER CYCLICAL", "SPECIALTY RETAIL"],
  ["ULTA", "CONSUMER CYCLICAL", "SPECIALTY RETAIL"],
  ["YUM", "CONSUMER CYCLICAL", "RESTAURANTS"],
  ["CHTR", "COMMUNICATION SERVICES", "TELECOM SERVICES"],
  ["EA", "COMMUNICATION SERVICES", "ELECTRONIC GAMING"],
  ["FOXA", "COMMUNICATION SERVICES", "ENTERTAINMENT"],
  ["IPG", "COMMUNICATION SERVICES", "ADVERTISING"],
  ["LYV", "COMMUNICATION SERVICES", "ENTERTAINMENT"],
  ["MTCH", "COMMUNICATION SERVICES", "INTERNET CONTENT"],
  ["OMC", "COMMUNICATION SERVICES", "ADVERTISING"],
  ["TTWO", "COMMUNICATION SERVICES", "ELECTRONIC GAMING"],
  ["WBD", "COMMUNICATION SERVICES", "ENTERTAINMENT"],
  ["ADM", "CONSUMER DEFENSIVE", "FARM PRODUCTS"],
  ["BF-B", "CONSUMER DEFENSIVE", "BEVERAGES"],
  ["CAG", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["CHD", "CONSUMER DEFENSIVE", "HOUSEHOLD PRODUCTS"],
  ["CLX", "CONSUMER DEFENSIVE", "HOUSEHOLD PRODUCTS"],
  ["CPB", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["DG", "CONSUMER DEFENSIVE", "DISCOUNT STORES"],
  ["DLTR", "CONSUMER DEFENSIVE", "DISCOUNT STORES"],
  ["EL", "CONSUMER DEFENSIVE", "HOUSEHOLD PRODUCTS"],
  ["GIS", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["HSY", "CONSUMER DEFENSIVE", "CONFECTIONERS"],
  ["K", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["KDP", "CONSUMER DEFENSIVE", "BEVERAGES"],
  ["KHC", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["KMB", "CONSUMER DEFENSIVE", "HOUSEHOLD PRODUCTS"],
  ["KR", "CONSUMER DEFENSIVE", "GROCERY STORES"],
  ["MKC", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["SJM", "CONSUMER DEFENSIVE", "PACKAGED FOODS"],
  ["STZ", "CONSUMER DEFENSIVE", "BEVERAGES"],
  ["SYY", "CONSUMER DEFENSIVE", "FOOD DISTRIBUTION"],
  ["TSN", "CONSUMER DEFENSIVE", "FARM PRODUCTS"],
  ["AAL", "INDUSTRIALS", "AIRLINES"],
  ["ADP", "INDUSTRIALS", "STAFFING & EMPLOYMENT"],
  ["AME", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["CARR", "INDUSTRIALS", "BUILDING PRODUCTS"],
  ["CMI", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["CPRT", "INDUSTRIALS", "SPECIALTY BUSINESS"],
  ["CTAS", "INDUSTRIALS", "SPECIALTY BUSINESS"],
  ["DAL", "INDUSTRIALS", "AIRLINES"],
  ["DOV", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["EMR", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["FDX", "INDUSTRIALS", "INTEGRATED FREIGHT"],
  ["FAST", "INDUSTRIALS", "INDUSTRIAL DISTRIBUTION"],
  ["GWW", "INDUSTRIALS", "INDUSTRIAL DISTRIBUTION"],
  ["HUBB", "INDUSTRIALS", "ELECTRICAL EQUIPMENT"],
  ["IR", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["ITW", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["JCI", "INDUSTRIALS", "BUILDING PRODUCTS"],
  ["LHX", "INDUSTRIALS", "AEROSPACE & DEFENSE"],
  ["LUV", "INDUSTRIALS", "AIRLINES"],
  ["MAS", "INDUSTRIALS", "BUILDING PRODUCTS"],
  ["MMM", "INDUSTRIALS", "CONGLOMERATES"],
  ["NOC", "INDUSTRIALS", "AEROSPACE & DEFENSE"],
  ["ODFL", "INDUSTRIALS", "TRUCKING"],
  ["OTIS", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["PAYX", "INDUSTRIALS", "STAFFING & EMPLOYMENT"],
  ["PCAR", "INDUSTRIALS", "FARM & HEAVY MACHINERY"],
  ["PH", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["PWR", "INDUSTRIALS", "ENGINEERING & CONSTRUCTION"],
  ["ROK", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["RSG", "INDUSTRIALS", "WASTE MANAGEMENT"],
  ["TDG", "INDUSTRIALS", "AEROSPACE & DEFENSE"],
  ["UAL", "INDUSTRIALS", "AIRLINES"],
  ["UPS", "INDUSTRIALS", "INTEGRATED FREIGHT"],
  ["URI", "INDUSTRIALS", "RENTAL & LEASING"],
  ["VRSK", "INDUSTRIALS", "CONSULTING SERVICES"],
  ["WM", "INDUSTRIALS", "WASTE MANAGEMENT"],
  ["XYL", "INDUSTRIALS", "SPECIALTY INDUSTRIAL"],
  ["APA", "ENERGY", "OIL & GAS E&P"],
  ["BKR", "ENERGY", "OIL & GAS EQUIPMENT"],
  ["CTRA", "ENERGY", "OIL & GAS E&P"],
  ["DVN", "ENERGY", "OIL & GAS E&P"],
  ["EQT", "ENERGY", "OIL & GAS E&P"],
  ["FANG", "ENERGY", "OIL & GAS E&P"],
  ["HAL", "ENERGY", "OIL & GAS EQUIPMENT"],
  ["HES", "ENERGY", "OIL & GAS E&P"],
  ["KMI", "ENERGY", "OIL & GAS MIDSTREAM"],
  ["OKE", "ENERGY", "OIL & GAS MIDSTREAM"],
  ["OXY", "ENERGY", "OIL & GAS E&P"],
  ["TRGP", "ENERGY", "OIL & GAS MIDSTREAM"],
  ["VLO", "ENERGY", "OIL & GAS REFINING"],
  ["WMB", "ENERGY", "OIL & GAS MIDSTREAM"],
  ["AEE", "UTILITIES", "UTILITIES - REGULATED"],
  ["AEP", "UTILITIES", "UTILITIES - REGULATED"],
  ["AES", "UTILITIES", "UTILITIES - DIVERSIFIED"],
  ["AWK", "UTILITIES", "UTILITIES - WATER"],
  ["CMS", "UTILITIES", "UTILITIES - REGULATED"],
  ["CNP", "UTILITIES", "UTILITIES - REGULATED"],
  ["D", "UTILITIES", "UTILITIES - REGULATED"],
  ["DTE", "UTILITIES", "UTILITIES - REGULATED"],
  ["ED", "UTILITIES", "UTILITIES - REGULATED"],
  ["EIX", "UTILITIES", "UTILITIES - REGULATED"],
  ["ES", "UTILITIES", "UTILITIES - REGULATED"],
  ["ETR", "UTILITIES", "UTILITIES - REGULATED"],
  ["EXC", "UTILITIES", "UTILITIES - REGULATED"],
  ["FE", "UTILITIES", "UTILITIES - REGULATED"],
  ["PCG", "UTILITIES", "UTILITIES - REGULATED"],
  ["PEG", "UTILITIES", "UTILITIES - REGULATED"],
  ["PPL", "UTILITIES", "UTILITIES - REGULATED"],
  ["SRE", "UTILITIES", "UTILITIES - REGULATED"],
  ["WEC", "UTILITIES", "UTILITIES - REGULATED"],
  ["XEL", "UTILITIES", "UTILITIES - REGULATED"],
  ["ARE", "REAL ESTATE", "REIT - OFFICE"],
  ["AVB", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["BXP", "REAL ESTATE", "REIT - OFFICE"],
  ["CCI", "REAL ESTATE", "REIT - SPECIALTY"],
  ["DLR", "REAL ESTATE", "REIT - SPECIALTY"],
  ["EQR", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["ESS", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["EXR", "REAL ESTATE", "REIT - INDUSTRIAL"],
  ["INVH", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["IRM", "REAL ESTATE", "REIT - SPECIALTY"],
  ["KIM", "REAL ESTATE", "REIT - RETAIL"],
  ["MAA", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["O", "REAL ESTATE", "REIT - RETAIL"],
  ["PSA", "REAL ESTATE", "REIT - INDUSTRIAL"],
  ["REG", "REAL ESTATE", "REIT - RETAIL"],
  ["SBAC", "REAL ESTATE", "REIT - SPECIALTY"],
  ["UDR", "REAL ESTATE", "REIT - RESIDENTIAL"],
  ["VICI", "REAL ESTATE", "REIT - DIVERSIFIED"],
  ["VTR", "REAL ESTATE", "REIT - HEALTHCARE"],
  ["WELL", "REAL ESTATE", "REIT - HEALTHCARE"],
  ["WY", "REAL ESTATE", "REIT - SPECIALTY"],
  ["ALB", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["APD", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["BALL", "BASIC MATERIALS", "PACKAGING & CONTAINERS"],
  ["CE", "BASIC MATERIALS", "CHEMICALS"],
  ["CF", "BASIC MATERIALS", "AGRICULTURAL INPUTS"],
  ["CTVA", "BASIC MATERIALS", "AGRICULTURAL INPUTS"],
  ["DD", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["DOW", "BASIC MATERIALS", "CHEMICALS"],
  ["EMN", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["FMC", "BASIC MATERIALS", "AGRICULTURAL INPUTS"],
  ["IFF", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["IP", "BASIC MATERIALS", "PACKAGING & CONTAINERS"],
  ["LYB", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["MLM", "BASIC MATERIALS", "BUILDING MATERIALS"],
  ["MOS", "BASIC MATERIALS", "AGRICULTURAL INPUTS"],
  ["NUE", "BASIC MATERIALS", "STEEL"],
  ["PKG", "BASIC MATERIALS", "PACKAGING & CONTAINERS"],
  ["PPG", "BASIC MATERIALS", "SPECIALTY CHEMICALS"],
  ["STLD", "BASIC MATERIALS", "STEEL"],
  ["VMC", "BASIC MATERIALS", "BUILDING MATERIALS"],
];

const SP500_STOCKS: StockItem[] = (() => {
  const out: StockItem[] = [];
  REAL_SP500_STOCKS.forEach((s, i) => {
    out.push({
      id: `sp-${i + 1}`,
      symbol: s.symbol,
      tvSymbol: s.tvSymbol,
      name: s.name,
      sector: s.sector,
      industry: s.industry,
      indexes: ["US500", "GLOBAL"],
      price: s.price,
      change1d: s.change1d,
      change1w: Number((s.change1d * 1.8).toFixed(2)),
      change1m: Number((s.change1d * 3.4).toFixed(2)),
      rsi: Number((50 + s.change1d * 2.1).toFixed(1)),
      weight: s.weight,
    });
  });

  EXTRA_REAL_TICKERS.forEach(([sym, sector, industry], idx) => {
    const n = out.length + 1;
    const rawChg = ((((idx * 17 + 5) % 69) - 34) / 10) || 0.25;
    const chg = Number(rawChg.toFixed(2));
    const weight = Number((4.5 + ((idx * 3) % 7)).toFixed(1));
    out.push({
      id: `sp-${n}`,
      symbol: sym,
      tvSymbol: `NYSE:${sym}`,
      name: `${sym} Corp`,
      sector,
      industry,
      indexes: idx % 3 === 0 ? ["US500", "GLOBAL"] : ["US500"],
      price: Number((45 + ((idx * 19.3) % 310)).toFixed(2)),
      change1d: chg,
      change1w: Number((chg * 1.7).toFixed(2)),
      change1m: Number((chg * 3.2).toFixed(2)),
      rsi: Number((50 + chg * 2.0).toFixed(1)),
      weight,
    });
  });

  return out;
})();

const EXTRA_INDEX_STOCKS: StockItem[] = [
  { id: "kr-005930", symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", indexes: ["KOSPI200", "GLOBAL"], price: 58400, change1d: 2.45, change1w: 4.1, change1m: 3.8, rsi: 62.1, weight: 95 },
  { id: "kr-000660", symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", indexes: ["KOSPI200", "GLOBAL"], price: 194500, change1d: 4.1, change1w: 7.8, change1m: 11.4, rsi: 68.9, weight: 68 },
  { id: "tw-2330", symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "TECHNOLOGY", industry: "SEMICONDUCTORS", indexes: ["TAIEX", "GLOBAL"], price: 1065, change1d: 3.2, change1w: 5.6, change1m: 10.2, rsi: 65.4, weight: 115 },
  { id: "jp-8035", symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "TECHNOLOGY", industry: "SEMICONDUCTOR EQUIP", indexes: ["NI225", "GLOBAL"], price: 24650, change1d: 3.45, change1w: 6.2, change1m: 9.1, rsi: 66.8, weight: 48 },
  { id: "jp-7203", symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "CONSUMER CYCLICAL", industry: "AUTO MANUFACTURERS", indexes: ["NI225", "GLOBAL"], price: 2745, change1d: 1.65, change1w: 2.9, change1m: 4.6, rsi: 58.6, weight: 65 },
  { id: "hk-0700", symbol: "0700", tvSymbol: "HKEX:0700", name: "Tencent Holdings", sector: "COMMUNICATION SERVICES", industry: "INTERNET CONTENT", indexes: ["HSI", "GLOBAL"], price: 418.2, change1d: -1.45, change1w: -2.2, change1m: 1.4, rsi: 45.2, weight: 76 },
  { id: "hk-9988", symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "CONSUMER CYCLICAL", industry: "INTERNET RETAIL", indexes: ["HSI", "GLOBAL"], price: 89.4, change1d: -2.18, change1w: -3.5, change1m: -4.2, rsi: 42.6, weight: 52 },
  { id: "uk-SHEL", symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "ENERGY", industry: "OIL & GAS INTEGRATED", indexes: ["FTSE100", "GLOBAL"], price: 2610, change1d: 2.15, change1w: 3.8, change1m: 5.2, rsi: 60.9, weight: 54 },
  { id: "uk-AZN", symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca", sector: "HEALTHCARE", industry: "DRUG MANUFACTURERS", indexes: ["FTSE100", "GLOBAL"], price: 10640, change1d: 0.72, change1w: 1.6, change1m: 2.9, rsi: 54.5, weight: 58 },
  { id: "de-SAP", symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "TECHNOLOGY", industry: "SOFTWARE - APPLICATION", indexes: ["DAX40", "GLOBAL"], price: 228.9, change1d: 1.74, change1w: 3.1, change1m: 6.7, rsi: 59.3, weight: 60 },
  { id: "fr-MC", symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH", sector: "CONSUMER CYCLICAL", industry: "APPAREL RETAIL", indexes: ["CAC40", "GLOBAL"], price: 618.4, change1d: -0.88, change1w: -1.9, change1m: -3.1, rsi: 47.0, weight: 56 },
  { id: "in-RELIANCE", symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance Industries", sector: "ENERGY", industry: "OIL & GAS INTEGRATED", indexes: ["NIFTY50", "GLOBAL"], price: 1292.4, change1d: 1.45, change1w: 2.6, change1m: 4.9, rsi: 58.1, weight: 48 },
  { id: "ca-RY", symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank of Canada", sector: "FINANCIAL", industry: "BANKS - DIVERSIFIED", indexes: ["TSX60", "GLOBAL"], price: 174.2, change1d: 0.85, change1w: 1.9, change1m: 4.6, rsi: 55.4, weight: 45 },
];

const ALL_STOCKS: StockItem[] = [...SP500_STOCKS, ...EXTRA_INDEX_STOCKS];

// Squarified weighted treemap packer (fills 100% of bounding box proportionally)
function packSquarified<T>(
  entries: { item: T; weight: number }[],
  rect: Rect
): { item: T; rect: Rect }[] {
  if (!entries.length || rect.w <= 0 || rect.h <= 0) return [];
  const sorted = [...entries].sort((a, b) => b.weight - a.weight);
  const totalWeight = sorted.reduce((s, e) => s + Math.max(e.weight, 0.2), 0);
  if (totalWeight <= 0) return [];

  const totalArea = rect.w * rect.h;
  const scaled = sorted.map((e) => ({
    item: e.item,
    area: (Math.max(e.weight, 0.2) / totalWeight) * totalArea,
  }));

  const out: { item: T; rect: Rect }[] = [];
  let cx = rect.x;
  let cy = rect.y;
  let cw = rect.w;
  let ch = rect.h;

  const worstAspect = (rowAreas: number[], sideLen: number) => {
    if (!rowAreas.length || sideLen <= 0) return Infinity;
    const sum = rowAreas.reduce((a, b) => a + b, 0);
    const maxA = Math.max(...rowAreas);
    const minA = Math.min(...rowAreas);
    const s2 = sideLen * sideLen;
    return Math.max((s2 * maxA) / (sum * sum), (sum * sum) / (s2 * minA));
  };

  let idx = 0;
  while (idx < scaled.length && cw > 0.05 && ch > 0.05) {
    const shortSide = Math.min(cw, ch);
    const row: typeof scaled = [scaled[idx]];
    let rowAreas = [scaled[idx].area];
    idx++;

    while (idx < scaled.length) {
      const nextAreas = [...rowAreas, scaled[idx].area];
      if (worstAspect(nextAreas, shortSide) <= worstAspect(rowAreas, shortSide)) {
        row.push(scaled[idx]);
        rowAreas = nextAreas;
        idx++;
      } else {
        break;
      }
    }

    const rowSum = rowAreas.reduce((a, b) => a + b, 0);
    if (cw >= ch) {
      const stripW = Math.min(cw, rowSum / ch);
      let yPos = cy;
      row.forEach((entry, rIdx) => {
        const itemH =
          rIdx === row.length - 1
            ? cy + ch - yPos
            : stripW > 0
            ? entry.area / stripW
            : 0;
        out.push({
          item: entry.item,
          rect: { x: cx, y: yPos, w: stripW, h: Math.max(itemH, 0) },
        });
        yPos += itemH;
      });
      cx += stripW;
      cw -= stripW;
    } else {
      const stripH = Math.min(ch, rowSum / cw);
      let xPos = cx;
      row.forEach((entry, rIdx) => {
        const itemW =
          rIdx === row.length - 1
            ? cx + cw - xPos
            : stripH > 0
            ? entry.area / stripH
            : 0;
        out.push({
          item: entry.item,
          rect: { x: xPos, y: cy, w: Math.max(itemW, 0), h: stripH },
        });
        xPos += itemW;
      });
      cy += stripH;
      ch -= stripH;
    }
  }

  return out;
}

// Exact Finviz matte color scale
function getFinvizColor(pct: number): string {
  if (pct >= 3.0) return "#30cc5a";
  if (pct >= 1.5) return "#2f9e4f";
  if (pct > 0) return "#35764e";
  if (pct === 0) return "#414554";
  if (pct > -1.2) return "#8b444e";
  if (pct > -2.5) return "#bf4045";
  return "#f63538";
}

const COUNTRY_CALENDAR_DATA: Record<Top10Country, CalendarRow[]> = {
  "United States": [
    { date: "Dec 04", time: "22:30 KST", event: "Non-Farm Payrolls (NFP)", impact: "High", forecast: "+185K", previous: "+162K" },
    { date: "Dec 10", time: "22:30 KST", event: "US CPI Inflation (YoY)", impact: "High", forecast: "2.7%", previous: "2.6%" },
    { date: "Dec 11", time: "04:00 KST", event: "FOMC Interest Rate Decision", impact: "High", forecast: "4.50%", previous: "4.75%" },
  ],
  China: [
    { date: "Dec 03", time: "10:45 KST", event: "Caixin Services PMI", impact: "High", forecast: "52.4", previous: "52.0" },
    { date: "Dec 09", time: "10:30 KST", event: "China CPI Inflation (YoY)", impact: "High", forecast: "0.5%", previous: "0.3%" },
  ],
  Japan: [
    { date: "Dec 08", time: "08:50 KST", event: "Japan Q3 GDP (QoQ)", impact: "High", forecast: "0.3%", previous: "0.2%" },
    { date: "Dec 19", time: "12:00 KST", event: "Bank of Japan Rate Decision", impact: "High", forecast: "0.25%", previous: "0.25%" },
  ],
  India: [
    { date: "Dec 06", time: "13:30 KST", event: "RBI Repo Rate Decision", impact: "High", forecast: "6.50%", previous: "6.50%" },
    { date: "Dec 12", time: "21:00 KST", event: "India CPI Inflation (YoY)", impact: "High", forecast: "5.5%", previous: "6.2%" },
  ],
  "United Kingdom": [
    { date: "Dec 13", time: "16:00 KST", event: "Monthly GDP (MoM)", impact: "High", forecast: "0.2%", previous: "-0.1%" },
    { date: "Dec 19", time: "21:00 KST", event: "Bank of England Bank Rate", impact: "High", forecast: "4.75%", previous: "4.75%" },
  ],
  France: [
    { date: "Dec 11", time: "16:45 KST", event: "France CPI (YoY)", impact: "High", forecast: "1.4%", previous: "1.2%" },
    { date: "Dec 12", time: "22:15 KST", event: "ECB Rate Decision", impact: "High", forecast: "3.00%", previous: "3.25%" },
  ],
  Canada: [
    { date: "Dec 06", time: "22:30 KST", event: "Employment & Jobless Rate", impact: "High", forecast: "6.5%", previous: "6.5%" },
    { date: "Dec 11", time: "23:45 KST", event: "Bank of Canada Policy Rate", impact: "High", forecast: "3.25%", previous: "3.75%" },
  ],
  "South Korea": [
    { date: "Dec 03", time: "08:00 KST", event: "South Korea GDP (QoQ)", impact: "High", forecast: "0.2%", previous: "0.1%" },
    { date: "Dec 05", time: "08:00 KST", event: "CPI Inflation (YoY)", impact: "High", forecast: "1.6%", previous: "1.3%" },
  ],
  Germany: [
    { date: "Dec 06", time: "16:00 KST", event: "Industrial Production (MoM)", impact: "High", forecast: "-0.8%", previous: "-2.5%" },
    { date: "Dec 11", time: "16:00 KST", event: "Germany CPI (YoY)", impact: "High", forecast: "2.2%", previous: "2.0%" },
  ],
  Taiwan: [
    { date: "Dec 05", time: "17:00 KST", event: "Export Orders (YoY)", impact: "High", forecast: "+8.5%", previous: "+4.9%" },
    { date: "Dec 19", time: "16:00 KST", event: "CBC Rate Decision", impact: "High", forecast: "2.00%", previous: "2.00%" },
  ],
};

const GLOBAL_NEWS_ITEMS: NewsRow[] = [
  { id: "n1", country: "United States", title: "US 500 tech, financials, and energy react ahead of payrolls and CPI", source: "Global Wire", time: "10m ago", summary: "Large-cap US equities trade across semiconductor, banking, and energy themes." },
  { id: "n2", country: "China", title: "China services PMI and stimulus headlines shape Asia-Pacific trading", source: "Asia Desk", time: "22m ago", summary: "Hong Kong and mainland indices balance domestic demand and policy signals." },
  { id: "n3", country: "Japan", title: "Nikkei 225 exporters and chip equipment stocks watch currency moves", source: "Tokyo Desk", time: "31m ago", summary: "Tokyo Electron and Toyota respond to rate and export outlooks." },
  { id: "n4", country: "India", title: "Nifty 50 large caps track RBI policy and domestic credit growth", source: "Mumbai Desk", time: "40m ago", summary: "Indian banks, IT firms, and energy majors stay in focus." },
  { id: "n5", country: "United Kingdom", title: "FTSE 100 energy and pharma majors adjust to sterling and BoE path", source: "London Desk", time: "49m ago", summary: "Shell and AstraZeneca anchor London benchmark activity." },
  { id: "n6", country: "France", title: "CAC 40 luxury and industrial leaders weigh European demand data", source: "Paris Desk", time: "58m ago", summary: "LVMH and TotalEnergies remain key index drivers." },
  { id: "n7", country: "Canada", title: "S&P/TSX 60 banks and energy producers track rate cuts and commodities", source: "Toronto Desk", time: "1h ago", summary: "Royal Bank and Enbridge lead Canadian large-cap flows." },
  { id: "n8", country: "South Korea", title: "KOSPI 200 memory chipmakers hold attention on global AI server demand", source: "Seoul Desk", time: "1h ago", summary: "SK Hynix and Samsung Electronics move with semiconductor sentiment." },
  { id: "n9", country: "Germany", title: "DAX software and industrial names monitor Eurozone factory output", source: "Frankfurt Desk", time: "2h ago", summary: "SAP and Siemens anchor German blue-chip activity." },
  { id: "n10", country: "Taiwan", title: "TAIEX foundry leaders track global semiconductor order momentum", source: "Taipei Desk", time: "2h ago", summary: "TSMC leads Taiwan benchmark weightings." },
];

const FX_RATES_USD: Record<string, number> = {
  USD: 1,
  KRW: 1384.5,
  EUR: 0.9223,
  JPY: 152.8,
  GBP: 0.7834,
  UZS: 12850.0,
  CNY: 7.241,
};

export function MarketsExplorer() {
  const { tText } = useLanguage();

  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [selectedIndex, setSelectedIndex] = useState<IndexId>("US500");
  const [indexDropdownOpen, setIndexDropdownOpen] = useState<boolean>(false);
  const [perfHorizon, setPerfHorizon] = useState<"1d" | "1w" | "1m">("1d");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [hoveredStock, setHoveredStock] = useState<StockItem | null>(null);

  const [calendarCountry, setCalendarCountry] = useState<Top10Country | null>(null);
  const [countryFilterOpen, setCountryFilterOpen] = useState<boolean>(false);
  const [selectedNewsCountry, setSelectedNewsCountry] = useState<Top10Country | "All">("All");

  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "KRX:005930",
    "TWSE:2330",
    "NASDAQ:AAPL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");

  // Calculators
  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");
  const [pipLots, setPipLots] = useState("1.0");
  const [pipPair, setPipPair] = useState("EUR/USD");
  const [marginPositionUsd, setMarginPositionUsd] = useState("50000");
  const [marginLeverage, setMarginLeverage] = useState("100");
  const [profitSide, setProfitSide] = useState<"buy" | "sell">("buy");
  const [profitOpen, setProfitOpen] = useState("1.0800");
  const [profitClose, setProfitClose] = useState("1.0865");
  const [profitUnits, setProfitUnits] = useState("100000");
  const [pivotHigh, setPivotHigh] = useState("152.40");
  const [pivotLow, setPivotLow] = useState("146.10");
  const [pivotClose, setPivotClose] = useState("148.20");
  const [fibHigh, setFibHigh] = useState("155.00");
  const [fibLow, setFibLow] = useState("120.00");
  const [fibTrend, setFibTrend] = useState<"up" | "down">("up");
  const [compInitial, setCompInitial] = useState("10000");
  const [compMonthly, setCompMonthly] = useState("500");
  const [compRate, setCompRate] = useState("10");
  const [compYears, setCompYears] = useState("10");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPct, setRiskPct] = useState("1.5");
  const [entryPrice, setEntryPrice] = useState("100");
  const [stopLoss, setStopLoss] = useState("95");

  const getPct = (s: StockItem) =>
    perfHorizon === "1d" ? s.change1d : perfHorizon === "1w" ? s.change1w : s.change1m;

  const filteredStocks = useMemo(() => {
    const inIndex = ALL_STOCKS.filter((s) => s.indexes.includes(selectedIndex));
    const basePool = inIndex.length > 0 ? inIndex : SP500_STOCKS;

    if (!searchQuery.trim()) return basePool;
    const q = searchQuery.toLowerCase();
    return basePool.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.industry.toLowerCase().includes(q)
    );
  }, [selectedIndex, searchQuery]);

  // Full-bleed proportional sector + industry + stock treemap (zero empty slots)
  const packedSectorTree = useMemo(() => {
    const bySector: Record<string, StockItem[]> = {};
    for (const s of filteredStocks) {
      if (!bySector[s.sector]) bySector[s.sector] = [];
      bySector[s.sector].push(s);
    }

    const sectorEntries = Object.entries(bySector).map(([sector, stocks]) => ({
      item: { sector, stocks },
      weight: stocks.reduce((acc, st) => acc + st.weight, 0),
    }));

    const outerSectors = packSquarified(sectorEntries, { x: 0, y: 0, w: 100, h: 100 });

    return outerSectors.map(({ item: { sector, stocks }, rect: sRect }) => {
      const byInd: Record<string, StockItem[]> = {};
      for (const st of stocks) {
        if (!byInd[st.industry]) byInd[st.industry] = [];
        byInd[st.industry].push(st);
      }

      const indEntries = Object.entries(byInd).map(([industry, indStocks]) => ({
        item: { industry, indStocks },
        weight: indStocks.reduce((acc, st) => acc + st.weight, 0),
      }));

      const packedIndustries = packSquarified(indEntries, { x: 0, y: 0, w: 100, h: 100 }).map(
        ({ item: { industry, indStocks }, rect: iRect }) => {
          const stockEntries = indStocks.map((st) => ({ item: st, weight: st.weight }));
          const packedStocks = packSquarified(stockEntries, { x: 0, y: 0, w: 100, h: 100 });
          return { industry, rect: iRect, stocks: packedStocks };
        }
      );

      return { sector, rect: sRect, industries: packedIndustries };
    });
  }, [filteredStocks]);

  const flatPackedStocks = useMemo(
    () =>
      packSquarified(
        filteredStocks.map((st) => ({ item: st, weight: st.weight })),
        { x: 0, y: 0, w: 100, h: 100 }
      ),
    [filteredStocks]
  );

  const hoveredPeers = useMemo(() => {
    if (!hoveredStock) return [];
    return filteredStocks
      .filter(
        (s) => s.sector === hoveredStock.sector && s.industry === hoveredStock.industry
      )
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 8);
  }, [hoveredStock, filteredStocks]);

  const visibleNews = useMemo(() => {
    if (selectedNewsCountry === "All") return GLOBAL_NEWS_ITEMS;
    return GLOBAL_NEWS_ITEMS.filter((n) => n.country === selectedNewsCountry);
  }, [selectedNewsCountry]);

  const openChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setIndexDropdownOpen(false);
    setActiveTab("charts");
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Heat Map" },
    { id: "watchlist", label: "My Watchlist" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "tools", label: "Tools" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
  ];

  const toolItems: { id: ToolSubTab; label: string }[] = [
    { id: "currency", label: "Currency Converter" },
    { id: "pip", label: "Pip Calculator" },
    { id: "margin", label: "Margin Calculator" },
    { id: "profit", label: "Profit Calculator" },
    { id: "pivot", label: "Pivot Point" },
    { id: "fibonacci", label: "Fibonacci" },
    { id: "compound", label: "Compound Interest" },
    { id: "position", label: "Position Size & Risk" },
  ];

  const convertedFx =
    ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);
  const pipValueUsd = (Number(pipLots) || 0) * (pipPair.includes("JPY") ? 6.54 : 10);
  const requiredMargin =
    (Number(marginLeverage) || 1) > 0
      ? (Number(marginPositionUsd) || 0) / (Number(marginLeverage) || 1)
      : 0;
  const tradeProfit =
    ((Number(profitClose) || 0) - (Number(profitOpen) || 0)) *
    (Number(profitUnits) || 0) *
    (profitSide === "buy" ? 1 : -1);

  const pH = Number(pivotHigh) || 0,
    pL = Number(pivotLow) || 0,
    pC = Number(pivotClose) || 0;
  const pp = (pH + pL + pC) / 3;
  const r1 = 2 * pp - pL,
    s1 = 2 * pp - pH,
    r2 = pp + (pH - pL),
    s2 = pp - (pH - pL),
    r3 = pH + 2 * (pp - pL),
    s3 = pL - 2 * (pH - pp);

  const fH = Number(fibHigh) || 0,
    fL = Number(fibLow) || 0,
    fDiff = fH - fL;
  const fibLevels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0].map((lvl) => ({
    pct: `${(lvl * 100).toFixed(1)}%`,
    price: fibTrend === "up" ? fH - fDiff * lvl : fL + fDiff * lvl,
  }));

  const futureValue = useMemo(() => {
    const P = Number(compInitial) || 0,
      PMT = Number(compMonthly) || 0,
      r = (Number(compRate) || 0) / 100 / 12,
      n = (Number(compYears) || 0) * 12;
    if (r === 0) return P + PMT * n;
    return P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r);
  }, [compInitial, compMonthly, compRate, compYears]);

  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  const activeIndexMeta = INDEX_OPTIONS.find((x) => x.id === selectedIndex)!;

  return (
    <div className="relative space-y-1.5">
      {/* Top Tab Bar */}
      <div className="rounded-lg border border-slate-800/90 bg-[#091227] px-2 py-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setIndexDropdownOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#0284c7] text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                {tText(tab.label)}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText("Search ticker...")}
            className="w-44 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Finviz-Style Full-Bleed Treemap */}
      {activeTab === "markets" && (
        <div className="relative space-y-1.5">
          {/* Minimal Index & Horizon Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#1a1d26] px-2.5 py-1.5">
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndexDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded border border-slate-700 bg-[#12151c] px-3 py-1 text-xs font-bold text-white hover:border-sky-500"
              >
                <span>{activeIndexMeta.label}</span>
                <span className="text-[10px] text-slate-400">
                  {indexDropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {indexDropdownOpen && (
                <div className="absolute left-0 top-9 z-50 max-h-80 w-56 overflow-y-auto rounded-lg border border-slate-700 bg-[#181b24] py-1 shadow-2xl">
                  {INDEX_OPTIONS.map((idx) => (
                    <button
                      key={idx.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx.id);
                        setIndexDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition ${
                        selectedIndex === idx.id
                          ? "bg-sky-600/25 font-bold text-sky-300"
                          : "text-slate-200 hover:bg-slate-800"
                      }`}
                    >
                      <span>{idx.label}</span>
                      <span className="text-[10px] text-slate-400">{idx.region}</span>
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[11px] text-slate-400">
                {filteredStocks.length} stocks · Size represents market cap
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <select
                value={perfHorizon}
                onChange={(e) => setPerfHorizon(e.target.value as "1d" | "1w" | "1m")}
                className="rounded border border-slate-700 bg-[#12151c] px-2 py-1 text-xs font-semibold text-slate-200"
              >
                <option value="1d">1D</option>
                <option value="1w">1W</option>
                <option value="1m">1M</option>
              </select>

              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded border border-slate-700 bg-[#12151c] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-sky-500"
              >
                {groupBySector ? "Sectors ✓" : "Flat"}
              </button>
            </div>
          </div>

          {/* Full-Bleed Charcoal Treemap Canvas */}
          <div
            onMouseLeave={() => setHoveredStock(null)}
            className="relative h-[680px] w-full overflow-hidden rounded-lg border border-[#2a2e39] bg-[#1a1d26] p-1"
          >
            {groupBySector ? (
              <div className="relative h-full w-full">
                {packedSectorTree.map(({ sector, rect: sRect, industries }) => {
                  const isHoveredSector = hoveredStock?.sector === sector;
                  return (
                    <div
                      key={sector}
                      style={{
                        left: `${sRect.x}%`,
                        top: `${sRect.y}%`,
                        width: `${sRect.w}%`,
                        height: `${sRect.h}%`,
                        padding: "2px",
                      }}
                      className="absolute box-border overflow-hidden"
                    >
                      <div className="relative h-full w-full overflow-hidden bg-[#1a1d26]">
                        {/* Sector Title Strip */}
                        <div className="flex h-[15px] items-center bg-[#1a1d26] px-1 text-[9.5px] font-extrabold uppercase tracking-wide text-slate-200">
                          <span className="truncate">{sector}</span>
                        </div>

                        {/* Nested Sub-Industries */}
                        <div className="relative h-[calc(100%-15px)] w-full">
                          {industries.map(({ industry, rect: iRect, stocks }) => {
                            const isHoveredInd =
                              isHoveredSector && hoveredStock?.industry === industry;
                            const showIndHeader = iRect.w * sRect.w > 110 && iRect.h * sRect.h > 90;

                            return (
                              <div
                                key={industry}
                                style={{
                                  left: `${iRect.x}%`,
                                  top: `${iRect.y}%`,
                                  width: `${iRect.w}%`,
                                  height: `${iRect.h}%`,
                                  padding: "1px",
                                }}
                                className="absolute box-border overflow-hidden"
                              >
                                <div
                                  className={`relative h-full w-full overflow-hidden ${
                                    isHoveredInd
                                      ? "ring-2 ring-inset ring-[#facc15] z-20"
                                      : ""
                                  }`}
                                >
                                  {showIndHeader && (
                                    <div
                                      className={`flex h-[12px] items-center px-1 text-[8px] font-bold uppercase tracking-tight ${
                                        isHoveredInd
                                          ? "bg-[#facc15] text-black"
                                          : "bg-[#222632] text-slate-300"
                                      }`}
                                    >
                                      <span className="truncate">{industry}</span>
                                    </div>
                                  )}

                                  <div
                                    className={`relative w-full ${
                                      showIndHeader ? "h-[calc(100%-12px)]" : "h-full"
                                    }`}
                                  >
                                    {stocks.map(({ item: st, rect: stRect }) => {
                                      const pct = getPct(st);
                                      const globalW = (stRect.w / 100) * (iRect.w / 100) * sRect.w;
                                      const globalH = (stRect.h / 100) * (iRect.h / 100) * sRect.h;
                                      const area = globalW * globalH;
                                      const isLarge = area >= 28;
                                      const isMedium = area >= 7;
                                      const isTiny = area >= 1.8;

                                      return (
                                        <button
                                          key={st.id}
                                          type="button"
                                          onMouseEnter={() => setHoveredStock(st)}
                                          onClick={() => openChart(st.tvSymbol)}
                                          style={{
                                            left: `${stRect.x}%`,
                                            top: `${stRect.y}%`,
                                            width: `${stRect.w}%`,
                                            height: `${stRect.h}%`,
                                            backgroundColor: getFinvizColor(pct),
                                          }}
                                          className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[#1a1d26] px-0.5 text-center leading-none text-white transition hover:brightness-110"
                                        >
                                          {isLarge ? (
                                            <>
                                              <span className="max-w-full truncate text-sm font-extrabold tracking-tight sm:text-base">
                                                {st.symbol}
                                              </span>
                                              <span className="mt-0.5 font-mono text-[11px] font-bold tabular-nums">
                                                {pct >= 0 ? "+" : ""}
                                                {pct.toFixed(2)}%
                                              </span>
                                            </>
                                          ) : isMedium ? (
                                            <>
                                              <span className="max-w-full truncate text-[10px] font-extrabold">
                                                {st.symbol}
                                              </span>
                                              <span className="mt-0.5 font-mono text-[8.5px] font-semibold tabular-nums">
                                                {pct >= 0 ? "+" : ""}
                                                {pct.toFixed(2)}%
                                              </span>
                                            </>
                                          ) : isTiny ? (
                                            <span className="max-w-full truncate text-[7.5px] font-bold">
                                              {st.symbol}
                                            </span>
                                          ) : null}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="relative h-full w-full">
                {flatPackedStocks.map(({ item: st, rect: stRect }) => {
                  const pct = getPct(st);
                  const area = stRect.w * stRect.h;
                  const isLarge = area >= 28;
                  const isMedium = area >= 7;
                  const isTiny = area >= 1.8;

                  return (
                    <button
                      key={st.id}
                      type="button"
                      onMouseEnter={() => setHoveredStock(st)}
                      onClick={() => openChart(st.tvSymbol)}
                      style={{
                        left: `${stRect.x}%`,
                        top: `${stRect.y}%`,
                        width: `${stRect.w}%`,
                        height: `${stRect.h}%`,
                        backgroundColor: getFinvizColor(pct),
                      }}
                      className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[#1a1d26] px-0.5 text-center leading-none text-white hover:brightness-110"
                    >
                      {isLarge ? (
                        <>
                          <span className="max-w-full truncate text-sm font-extrabold">
                            {st.symbol}
                          </span>
                          <span className="mt-0.5 font-mono text-xs font-bold tabular-nums">
                            {pct >= 0 ? "+" : ""}
                            {pct.toFixed(2)}%
                          </span>
                        </>
                      ) : isMedium ? (
                        <>
                          <span className="max-w-full truncate text-[10px] font-bold">
                            {st.symbol}
                          </span>
                          <span className="font-mono text-[8.5px]">
                            {pct >= 0 ? "+" : ""}
                            {pct.toFixed(2)}%
                          </span>
                        </>
                      ) : isTiny ? (
                        <span className="max-w-full truncate text-[7.5px] font-bold">
                          {st.symbol}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Finviz-Style Hover Card with Industry Peers */}
            {hoveredStock && (
              <div className="pointer-events-none absolute right-3 top-3 z-40 w-72 rounded border border-slate-600 bg-[#1a1e29]/95 p-3 text-xs text-slate-200 shadow-2xl backdrop-blur">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#facc15]">
                  {hoveredStock.sector} - {hoveredStock.industry}
                </div>
                <div className="mb-2 flex items-baseline justify-between border-b border-slate-700 pb-2">
                  <div>
                    <div className="text-base font-extrabold text-white">
                      {hoveredStock.symbol}
                    </div>
                    <div className="text-[11px] text-slate-400">{hoveredStock.name}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-sm font-bold text-white">
                      {hoveredStock.price.toFixed(2)}
                    </div>
                    <div
                      className={`text-xs font-bold ${
                        getPct(hoveredStock) >= 0 ? "text-[#30cc5a]" : "text-[#f63538]"
                      }`}
                    >
                      {getPct(hoveredStock) >= 0 ? "+" : ""}
                      {getPct(hoveredStock).toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  {hoveredPeers.map((peer) => {
                    const pPct = getPct(peer);
                    const isSelf = peer.id === hoveredStock.id;
                    return (
                      <div
                        key={peer.id}
                        className={`flex items-center justify-between rounded px-1.5 py-0.5 font-mono text-[11px] ${
                          isSelf ? "bg-slate-700/80 font-bold text-white" : "text-slate-300"
                        }`}
                      >
                        <span>{peer.symbol}</span>
                        <span>{peer.price.toFixed(2)}</span>
                        <span className={pPct >= 0 ? "text-[#30cc5a]" : "text-[#f63538]"}>
                          {pPct >= 0 ? "+" : ""}
                          {pPct.toFixed(2)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Finviz Exact Bottom Color Scale */}
          <div className="flex items-center justify-end gap-0.5 text-[10px] font-bold text-white">
            <span className="bg-[#f63538] px-2 py-0.5">-3%</span>
            <span className="bg-[#bf4045] px-2 py-0.5">-2%</span>
            <span className="bg-[#8b444e] px-2 py-0.5">-1%</span>
            <span className="bg-[#414554] px-2 py-0.5">0%</span>
            <span className="bg-[#35764e] px-2 py-0.5">+1%</span>
            <span className="bg-[#2f9e4f] px-2 py-0.5">+2%</span>
            <span className="bg-[#30cc5a] px-2 py-0.5">+3%</span>
          </div>
        </div>
      )}

      {/* News Tab */}
      {activeTab === "news" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">
                {selectedNewsCountry === "All"
                  ? tText("Global Market News")
                  : `${selectedNewsCountry} ${tText("News")}`}
              </span>
              {selectedNewsCountry !== "All" && (
                <button
                  type="button"
                  onClick={() => setSelectedNewsCountry("All")}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300 hover:text-white"
                >
                  All Global
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCountryFilterOpen((prev) => !prev)}
              title="Filter by Top 10 Countries"
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                countryFilterOpen || selectedNewsCountry !== "All"
                  ? "border-sky-500 bg-sky-600 text-white"
                  : "border-slate-700 bg-[#060e21] text-slate-200 hover:border-sky-500"
              }`}
            >
              <span>🌐</span>
              <span>Top 10</span>
            </button>
          </div>

          {countryFilterOpen && (
            <div className="mb-4 flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-[#060e21] p-2.5">
              <button
                type="button"
                onClick={() => setSelectedNewsCountry("All")}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  selectedNewsCountry === "All"
                    ? "bg-sky-600 text-white"
                    : "bg-[#091227] text-slate-300 hover:text-white"
                }`}
              >
                Global All
              </button>
              {TOP_10_COUNTRIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedNewsCountry(c)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    selectedNewsCountry === c
                      ? "bg-sky-600 text-white"
                      : "bg-[#091227] text-slate-300 hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {visibleNews.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-slate-800 bg-[#060e21] p-3.5"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-sky-400">{n.country}</span>
                  <span>•</span>
                  <span>{n.source}</span>
                  <span>•</span>
                  <span>{n.time}</span>
                </div>
                <div className="mb-1 text-sm font-bold text-white">{n.title}</div>
                <p className="text-slate-400">{n.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Economic Calendar */}
      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 text-xs font-bold text-white">
            {tText("Select a country to view economic calendar")}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {TOP_10_COUNTRIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCalendarCountry(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  calendarCountry === c
                    ? "bg-sky-600 text-white"
                    : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {!calendarCountry ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#060e21] p-6 text-center text-slate-400">
              Choose a country above to see its upcoming economic calendar data.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Date</th>
                    <th className="py-2">Time</th>
                    <th className="py-2">Event</th>
                    <th className="py-2">Impact</th>
                    <th className="py-2 text-right">Forecast</th>
                    <th className="py-2 text-right">Previous</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {COUNTRY_CALENDAR_DATA[calendarCountry].map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono text-slate-300">{row.date}</td>
                      <td className="py-2.5 font-mono text-slate-400">{row.time}</td>
                      <td className="py-2.5 font-semibold text-white">{row.event}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            row.impact === "High"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {row.impact}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono text-sky-300">{row.forecast}</td>
                      <td className="py-2.5 text-right font-mono text-slate-400">{row.previous}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Tools Tab */}
      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {toolItems.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`rounded px-3 py-1.5 font-semibold ${
                  activeTool === t.id
                    ? "bg-sky-600 text-white"
                    : "bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {tText(t.label)}
              </button>
            ))}
          </div>

          {activeTool === "currency" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={fxAmount}
                onChange={(e) => setFxAmount(e.target.value)}
                className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <select
                value={fxFrom}
                onChange={(e) => setFxFrom(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                {Object.keys(FX_RATES_USD).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span>→</span>
              <select
                value={fxTo}
                onChange={(e) => setFxTo(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                {Object.keys(FX_RATES_USD).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="font-bold text-emerald-400">
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
              </span>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={pipPair}
                onChange={(e) => setPipPair(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                <option value="EUR/USD">EUR/USD</option>
                <option value="GBP/USD">GBP/USD</option>
                <option value="USD/JPY">USD/JPY</option>
              </select>
              <input
                type="number"
                step="0.1"
                value={pipLots}
                onChange={(e) => setPipLots(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">${pipValueUsd.toFixed(2)} / pip</span>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                value={marginPositionUsd}
                onChange={(e) => setMarginPositionUsd(e.target.value)}
                className="w-36 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={marginLeverage}
                onChange={(e) => setMarginLeverage(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-sky-400">
                Margin: ${requiredMargin.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={profitSide}
                onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
              <input
                type="number"
                step="0.0001"
                value={profitOpen}
                onChange={(e) => setProfitOpen(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                step="0.0001"
                value={profitClose}
                onChange={(e) => setProfitClose(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={profitUnits}
                onChange={(e) => setProfitUnits(e.target.value)}
                className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                P&amp;L: {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "pivot" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={pivotHigh}
                  onChange={(e) => setPivotHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotLow}
                  onChange={(e) => setPivotLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotClose}
                  onChange={(e) => setPivotClose(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
                <div>S3: {s3.toFixed(2)}</div>
                <div>S2: {s2.toFixed(2)}</div>
                <div>S1: {s1.toFixed(2)}</div>
                <div className="text-sky-400">PP: {pp.toFixed(2)}</div>
                <div className="text-emerald-400">R1: {r1.toFixed(2)}</div>
                <div className="text-emerald-400">R2: {r2.toFixed(2)}</div>
                <div className="text-emerald-400">R3: {r3.toFixed(2)}</div>
              </div>
            </div>
          )}

          {activeTool === "fibonacci" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={fibHigh}
                  onChange={(e) => setFibHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={fibLow}
                  onChange={(e) => setFibLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <select
                  value={fibTrend}
                  onChange={(e) => setFibTrend(e.target.value as "up" | "down")}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  <option value="up">Uptrend</option>
                  <option value="down">Downtrend</option>
                </select>
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
                {fibLevels.map((f) => (
                  <div key={f.pct}>
                    <div className="text-slate-400">{f.pct}</div>
                    <div className="text-sky-400">{f.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === "compound" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={compInitial}
                onChange={(e) => setCompInitial(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compMonthly}
                onChange={(e) => setCompMonthly(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compRate}
                onChange={(e) => setCompRate(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compYears}
                onChange={(e) => setCompYears(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                FV: ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
          )}

          {activeTool === "position" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                Risk: ${riskDollars.toFixed(2)} · Shares: {positionShares}
              </span>
            </div>
          )}
        </Card>
      )}

      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("My Watchlist")} ({watchlist.length})
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((sym) => (
              <div
                key={sym}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => openChart(sym)}
                  className="font-bold text-sky-400 hover:underline"
                >
                  {sym}
                </button>
                <button
                  type="button"
                  onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))}
                  className="text-[11px] text-slate-400 hover:text-rose-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "technical" || activeTab === "screener" || activeTab === "analysis") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {activeIndexMeta.label} ({filteredStocks.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Company</th>
                  <th className="py-2">Sector</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change</th>
                  <th className="py-2 text-right">RSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {filteredStocks.slice(0, 120).map((s) => {
                  const pct = getPct(s);
                  return (
                    <tr
                      key={s.id}
                      onClick={() => openChart(s.tvSymbol)}
                      className="cursor-pointer hover:bg-slate-800/50"
                    >
                      <td className="py-2 font-bold text-sky-400">{s.symbol}</td>
                      <td className="py-2">{s.name}</td>
                      <td className="py-2 text-slate-400">{s.sector}</td>
                      <td className="py-2 text-right font-mono">{s.price.toLocaleString()}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          pct >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {pct >= 0 ? "+" : ""}
                        {pct.toFixed(2)}%
                      </td>
                      <td className="py-2 text-right font-mono">{s.rsi}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
