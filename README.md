# Kalvium VAPT Lab — working prototype

One Kalvium-owned browser experience for the AMET Semester 6 VAPT and Ethical Hacking course (244CS1A63KTE).

**Status:** functional local prototype, not a production deployment or a completed 54-LU course. Network, terminal, target services, insecure query traces and rendering traces are controlled simulations. There is no live vulnerable application, arbitrary shell, exploit framework execution or OS-level lab isolation in this release. Secure query regression uses real parameterized SQLite queries against a disposable synthetic database.

## Run locally

Operator prerequisite: **Node.js 24+**. Students only need a browser once Kalvium hosts the application. No npm runtime dependencies or external training services are required.

```bash
npm run setup
npm run check
npm test
npm start
```

Open **http://127.0.0.1:3000**.

- `.local-credentials` contains the generated mentor password and student invite. Read locally; do not commit or share the mentor password.
- Mentor email: `mentor@kalvium.local`.
- Create a student account in the browser using the generated invite; minimum password length: 12 characters.
- Use separate browser profiles/private windows for mentor and student sessions.
- `npm run setup` preserves an existing `.env`. Password changes in `.env` do not rotate an existing database account; local development reset requires stopping the server and deliberately removing `var/` (deletes all local users/progress). Do not use that as production account management.
- Data persists in `var/lab.sqlite`; resetting an individual exercise never deletes attempts, best scores or completion.

## What works

| Component | Prototype behavior |
|---|---|
| Authentication | Invite-based student registration; mentor bootstrap; scrypt password hashing; expiring server sessions; HttpOnly/SameSite cookies; CSRF tokens |
| Dashboard | Five modules; exact 54 mandatory LU titles; practice links, saved attempts, category scores and linked-LU completion |
| Reconnaissance | Interactive local DNS and header datasets; authorization-bound asset identification |
| Network | Stateful private topology, discovery, service banners, generated unexpected management port; no network packets sent |
| Linux | Persistent per-student simulated filesystem permissions and allowlisted command parser; no operating-system commands executed |
| SQL injection learning | Prepared vulnerable-query evidence; secure-mode selection; real parameterized-query regression; no injectable endpoint |
| XSS learning | Prepared rendering evidence; plain-text versus HTML-sink model; untrusted HTML is never executed |
| Remediation | Control changes, before/after assertions and normal-use checks |
| Integrated challenge | Discovery and inspection prerequisites, configuration changes, unnecessary exposure closure and retest |
| Mentor | Student progress; prototype scenario solutions/reset notes; hints/reset audit; enable/disable individual scenarios |

The dashboard explicitly labels unimplemented LUs **Planned**. Twelve LUs link to seven reusable prototype workspaces (six requested exercise types plus one integrated scenario). Those links validate prototype practical capability, not completion of the entire authored learning flow. Complete mentor guides and independent fixtures for all 54 LUs remain future work.

### Curriculum

1. Ethical Hacking and Reconnaissance — 10 LUs
2. Network and System Security Assessment — 11 LUs
3. Web Application Security Testing — 12 LUs
4. Vulnerability Validation and Exploitation — 11 LUs
5. End-to-End VAPT and Remediation — 10 LUs

Approximately 70% hands-on and 30% conceptual learning is the course design target, not measured student dwell time. `data/course.json` preserves the supplied titles and eight-step LU flow. Full lesson authoring and time-budget validation are not complete.

### Assessment

- Guided practical labs: 25%
- Independent skill challenges: 25%
- Module-level practical checkpoints: 20%
- Conceptual checks: 10%
- Final integrated challenge: 20%

Within each prototype category, available exercise best scores are averaged, then weighted. This score is explicitly **prototype-only**; it must not be used as full-course certification. Server-observed actions and current state determine practical scores. Student-provided scores are ignored. Hints are unpenalized and logged. Scenario data can be inspected through a browser, so the prototype is formative, not a tamper-proof high-stakes examination environment.

## Project structure

```text
public/                  Browser UI (no external CDN)
server/app.mjs           HTTP routes, auth, persistence, authorization and scoring
server/labs.mjs          Teaching models and challenge validators
server/main.mjs          Local entry point
scripts/setup.mjs        Generate local configuration and secrets
specs/browser.spec.cjs    Optional Playwright browser test
playwright.config.cjs     Browser-test configuration
data/course.json         Exact five-module / 54-LU mapping
docs/                    HLD workbook, architecture and prototype validation guide
test/                    Built-in Node API/integration tests
```

## GitHub

Private project repository: **https://github.com/Kalvium-Program/kalvium-vapt-lab**. Code, HLD, tests, setup and deployment configuration live here together.

GitHub stores source and CI; **GitHub Pages cannot host this backend or persistent student data**. Repository created under the authenticated `Kalvium-Program` account; transfer to `nithyakrishnaa` requires the appropriate account authorization. Do not publish student data, `.env`, `.local-credentials` or `var/`.

See `docs/GITHUB-AND-HOSTING.md` for publishing and hosting boundaries.

## Production boundary

Do not expose the prototype as a real exploitation service. Browser-only access is not sandboxing. Before hosted use: HTTPS, secure cookies, institutional account lifecycle, operational monitoring, tested backups, capacity testing and security review. Actual command execution requires a separate hardened per-session sandbox service; Docker alone is not an adequate security claim. There is no terminal-container launcher or Docker socket access in this code.

See `docs/ARCHITECTURE.md`, `docs/PROTOTYPE-VALIDATION.md` and `docs/ROADMAP.md`.
