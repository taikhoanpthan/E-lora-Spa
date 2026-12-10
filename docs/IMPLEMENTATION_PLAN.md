# Implementation plan

1. **Foundation** — project setup, database core, authentication/RBAC, design tokens, layouts, seed and documentation.
2. **Public** — CMS-backed home, service catalogue/detail, pricing, campaign, content and contact pages.
3. **Booking & operations** — availability RPC, transactional reservation, lookup, calendar, customer, employee and resource workflows.
4. **Sales** — POS, immutable invoice/payment/refund ledger, commission and dashboard.
5. **Advanced ERP** — inventory ledger, packages, promotion engine, finance and reports.
6. **Readiness** — full RLS audit, test suite, SEO/PWA, performance/responsive audit and deployment runbook.

Each phase must pass lint, strict typecheck, unit/integration tests, build and UX states before its status is changed to complete.
