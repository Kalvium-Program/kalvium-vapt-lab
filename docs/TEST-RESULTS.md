# Validation performed

- `npm run check`: passed.
- `npm test`: 13/13 API/integration tests passed.
- Chromium Playwright walkthrough: 1/1 passed. Registered an actual student account; completed reconnaissance, network, Linux, SQL-control, XSS-control and remediation exercises through browser UI; signed in with mentor account and opened mentor progress/solutions. No browser page errors observed.
- Workbook: confirmed 54 LU rows, module counts 10/11/12/11/10, assessment weights sum to 100.

Browser automation tooling was installed outside the repository for developer validation, not as a student/runtime dependency. To rerun on a development machine, install `@playwright/test` locally with `npm install --no-save --package-lock=false @playwright/test`, then run `npx playwright install chromium` and `npx playwright test`. Do not commit generated browser-test databases. API CI does not require this browser installation.

Not validated: human student/mentor learning effectiveness, all 54 authored lessons, real OS sandboxing, live vulnerable service behavior, deployment, concurrency/load, backup restore or complete accessibility review. Prototype uses simulations and secured regression fixtures, not real exploit execution.
