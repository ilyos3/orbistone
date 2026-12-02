# ORBISTONE Navigation & Route Map

## 1. Current Routes Found in Repository
- `/` (`src/app/page.tsx`) — Main dashboard overview
- `/dashboard/market-snapshot`, `/dashboard/watchlist`, `/dashboard/my-activity`, `/dashboard/notifications`, `/dashboard/budget-planner`
- `/markets` (`src/app/markets/page.tsx`) — Markets hub (plus sub-links in `NAV_ITEMS` such as `/markets/market-indices`, `/markets/forex-markets`, `/markets/commodities`, `/markets/cryptocurrency`, `/markets/global-exchanges`, `/markets/economic-calendar`, `/markets/market-screener`)
- `/research` and `/research/[symbol]` — Company & equity research (plus sub-links in `NAV_ITEMS`)
- `/portfolio` and `/portfolio/budget-planner` — Portfolio & budget planner
- `/trading` — Trading workbench
- `/corporate-finance`, `/corporate-finance/budget-builder`, `/corporate-finance/forecast-builder` — Corporate finance & FP&A
- `/analysis` — Valuation & AI analysis workspace
- `/insights` and `/insights/[slug]` — Insights feed & articles
- `/projects`, `/advisory`, `/academy`, `/[...slug]` — Additional routes
- `/api/health`, `/api/markets`, `/api/portfolio`, `/api/research` — Backend route handlers

## 2. Consolidation & Alignment Plan
- **Centralize Navigation**: Drive `Sidebar`, `OrbistoneNav`, and `HorizontalSubnav` from a single canonical navigation configuration with consistent Lucide icons (`layout-dashboard`, `chart-no-axes-combined`, `search`, `briefcase-business`, `building-2`, `brain-circuit`, `lightbulb`, `graduation-cap`, `folder`, `credit-card`, `settings`, `bell`, `shield-check`, `shield`).
- **Eliminate Duplication**: Unify Dashboard and Markets Watchlists onto one shared watchlist service; separate Personal Budget (`/dashboard/budget-planner`) from Corporate Budget Builder (`/corporate-finance/budget-builder`); verify every subpage link resolves to a real route without broken or orphaned fallback links.
- **Guard Admin & Workspace Routes**: Restrict `/admin/*` strictly to verified administrator roles and scope user/organisation workspace routes to authenticated sessions.
