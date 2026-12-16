# Kalvium VAPT Lab

Browser-based practice environment. No HLD or curriculum files included.

Private repository: https://github.com/Kalvium-Program/kalvium-vapt-lab

## Features

- Student and mentor accounts; invited student registration.
- Reconnaissance, network, Linux, SQL-control, XSS-control, remediation and integrated workspaces.
- Per-student state, saved attempts, automatic scoring, hints and reset.
- Mentor progress view, solutions and scenario enable/disable.

**Prototype boundary:** network and terminal are simulations. SQLi/XSS exercises use prepared evidence and secure-control checks, not live exploitable services. No arbitrary shell or exploitation framework runs. Do not advertise this as a production-hardened sandbox.

## Local run

Operator needs Node.js 24+. Students only need a browser.

```bash
npm run setup
npm start
```

Open http://127.0.0.1:3000. Generated mentor credentials and student invite are in ignored `.local-credentials`. Never commit secrets or `var/`. Resetting an exercise preserves attempts and best scores.

## Live deployment on Render

1. Sign in at https://dashboard.render.com using an account authorized to access this private GitHub repository.
2. Choose **New → Blueprint** and connect `Kalvium-Program/kalvium-vapt-lab`.
3. Render reads `render.yaml`. Review **paid Starter service + persistent disk** costs before approving.
4. Supply `MENTOR_EMAIL`. Mentor password and student invite are generated environment secrets; retrieve them privately in Render's service settings after creation.
5. Deploy. Open the generated HTTPS service URL and verify `/api/health`.
6. Sign in as mentor; create a student account with the invite. Test exercises, reset and persistence across restart before sharing.

Docker config serves on `0.0.0.0:3000`, uses secure cookies and stores SQLite at `/app/var/lab.sqlite` on the persistent disk. GitHub Pages cannot run this backend. Hosting is not yet created; no costs accepted by project tooling. If the service reports disk permission errors, resolve mount ownership for container user `node` before retrying.

See `docs/ARCHITECTURE.md` for production security/operations gaps. Do not expose real vulnerable services. HTTPS, secure enrollment, backups, capacity testing and security review remain operator responsibilities.

## Tests

```bash
npm run check
npm test
```

13 API tests and a developer Chromium walkthrough validated the prototype. Browser test: `specs/browser.spec.cjs`; requires developer-only Playwright installation. No browser tooling is required on student laptops.
